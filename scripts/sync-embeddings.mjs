#!/usr/bin/env node
/**
 * Offline Catalog Embedding Sync (`gemini-embedding-001`, 256-dim Matryoshka + mandatory L2 normalization).
 *
 * Syncs only tools whose deterministic `content_hash` changed into Neon Postgres `tool_embeddings`
 * (`halfvec(256)`). Exits cleanly with an informative message when `GEMINI_API_KEY` or `DATABASE_URL`
 * is not configured so CI / local environments never crash.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";
import { neon } from "@neondatabase/serverless";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TOOLS_PATH = path.join(ROOT, "src/data/tools.json");
const NEIGHBORS_PATH = path.join(ROOT, "src/data/neighbors.json");

const MODEL_ID = "gemini-embedding-001";
const OUTPUT_DIMENSIONALITY = 256;
const BATCH_SIZE = 25;

/** Mandatory L2 normalization for Matryoshka embeddings below 3,072 dims. */
export function l2Normalize(vec) {
  let sumSq = 0;
  for (let i = 0; i < vec.length; i++) {
    sumSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(sumSq);
  if (!Number.isFinite(norm) || norm === 0) {
    return vec.map(() => 0);
  }
  return vec.map((v) => v / norm);
}

function serializeToolDocument(tool) {
  return [
    `Tool: ${tool.name} (${tool.slug})`,
    `Categories: ${(tool.categories || []).join(", ")}`,
    `Surfaces: ${(tool.controlSurface || []).join(", ")}`,
    `Autonomy: ${tool.autonomy || "unknown"}`,
    `Ops: ${(tool.editOps || []).join(", ")}`,
    `Inputs: ${(tool.inputs || []).join(", ")}`,
    `Exports: ${(tool.exports || []).join(", ")}`,
    `Hosting: ${(tool.hosting || []).join(", ")}`,
    `Pricing: ${(tool.pricingModel || []).join(", ")}, freeTier=${tool.freeTier}, openSource=${tool.openSource}`,
    `Summary EN: ${tool.summary || ""}`,
    `Summary ZH: ${tool.summaryZh || ""}`,
  ].join(" | ");
}

function sha256Hex(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const dbUrl = (process.env.DATABASE_URL || process.env.POSTGRES_URL || "").trim();

  if (!apiKey || !dbUrl) {
    console.log(
      "[embeddings:sync] Skipped: GEMINI_API_KEY and DATABASE_URL must both be set to sync pgvector embeddings.",
    );
    if (!apiKey) {
      console.log("  -> Missing GEMINI_API_KEY (get an API key from Google AI Studio for gemini-embedding-001).");
    }
    if (!dbUrl) {
      console.log("  -> Missing DATABASE_URL (provision Neon Postgres via `vercel install neon` and run `vercel env pull`).");
    }
    process.exit(0);
  }

  const tools = JSON.parse(readFileSync(TOOLS_PATH, "utf8"));
  const neighbors = existsSync(NEIGHBORS_PATH)
    ? JSON.parse(readFileSync(NEIGHBORS_PATH, "utf8"))
    : { similar: {}, pairedWith: {} };

  const sql = neon(dbUrl);
  await sql`CREATE EXTENSION IF NOT EXISTS vector`;

  const existingRows = await sql`SELECT slug, content_hash FROM tool_embeddings`;
  const existingHashes = new Map(existingRows.map((r) => [r.slug, r.content_hash]));

  const pending = [];
  for (const tool of tools) {
    const doc = serializeToolDocument(tool);
    const contentHash = sha256Hex(`${MODEL_ID}:${OUTPUT_DIMENSIONALITY}:${doc}`);
    if (existingHashes.get(tool.slug) === contentHash) continue;
    pending.push({ tool, doc, contentHash });
  }

  if (pending.length === 0) {
    console.log(`[embeddings:sync] All ${tools.length} tools are already up to date in tool_embeddings.`);
    return;
  }

  console.log(
    `[embeddings:sync] Embedding ${pending.length}/${tools.length} changed tools via ${MODEL_ID} (${OUTPUT_DIMENSIONALITY}-dim + L2 normalize)...`,
  );

  const ai = new GoogleGenAI({ apiKey });
  let synced = 0;

  for (let i = 0; i < pending.length; i += BATCH_SIZE) {
    const batch = pending.slice(i, i + BATCH_SIZE);
    const res = await ai.models.embedContent({
      model: MODEL_ID,
      contents: batch.map((item) => item.doc),
      config: {
        taskType: "RETRIEVAL_DOCUMENT",
        outputDimensionality: OUTPUT_DIMENSIONALITY,
      },
    });

    const vectors = res.embeddings || [];
    if (vectors.length !== batch.length) {
      throw new Error(`Expected ${batch.length} embeddings, received ${vectors.length}`);
    }

    for (let j = 0; j < batch.length; j++) {
      const { tool, contentHash } = batch[j];
      const rawValues = vectors[j]?.values;
      if (!Array.isArray(rawValues) || rawValues.length !== OUTPUT_DIMENSIONALITY) {
        throw new Error(`Invalid embedding vector dimensions for ${tool.slug}`);
      }
      const normalized = l2Normalize(rawValues);
      const vecLiteral = `[${normalized.join(",")}]`;
      const similarSlugs = (neighbors.similar?.[tool.slug] || []).map((x) => x.slug);
      const pairedJson = JSON.stringify(neighbors.pairedWith?.[tool.slug] || []);

      await sql`
        INSERT INTO tool_embeddings (slug, model_id, content_hash, embedding, similar_slugs, paired_slugs, updated_at)
        VALUES (
          ${tool.slug},
          ${MODEL_ID},
          ${contentHash},
          ${vecLiteral}::halfvec(256),
          ${similarSlugs},
          ${pairedJson}::jsonb,
          NOW()
        )
        ON CONFLICT (slug) DO UPDATE SET
          model_id = EXCLUDED.model_id,
          content_hash = EXCLUDED.content_hash,
          embedding = EXCLUDED.embedding,
          similar_slugs = EXCLUDED.similar_slugs,
          paired_slugs = EXCLUDED.paired_slugs,
          updated_at = NOW()
      `;
      synced += 1;
    }
  }

  console.log(`[embeddings:sync] Synced ${synced} embeddings into Neon tool_embeddings.`);
}

main().catch((err) => {
  console.error("[embeddings:sync] Fatal error:", err);
  process.exit(1);
});
