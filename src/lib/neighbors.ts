/**
 * Zero-DB-query accessor for build-time precomputed tool compatibility & alternatives graph
 * (`src/data/neighbors.json`). Powers `Best Paired With` and `Smart Alternatives` carousels.
 */
import neighborsData from "@/data/neighbors.json" with { type: "json" };
import { getTool } from "@/lib/catalog";
import type { Tool } from "@/lib/types";

export type SimilarReasonTag =
  | "cheaper"
  | "open-source"
  | "native-mcp"
  | "local-offline"
  | "nle-export";

export interface SimilarNeighborEntry {
  slug: string;
  score: number;
  reasons: SimilarReasonTag[];
}

export interface PairedNeighborEntry {
  slug: string;
  stage: string;
  handoff: string;
  handoffZh: string;
}

export interface NeighborsDataset {
  version: number;
  toolCount: number;
  similar: Record<string, SimilarNeighborEntry[]>;
  pairedWith: Record<string, PairedNeighborEntry[]>;
}

export interface HydratedSimilarTool {
  tool: Tool;
  score: number;
  reasons: SimilarReasonTag[];
}

export interface HydratedPairedTool {
  tool: Tool;
  stage: string;
  handoff: string;
  handoffZh: string;
}

const dataset = neighborsData as unknown as NeighborsDataset;

export function getSimilarTools(slug: string, limit = 6): HydratedSimilarTool[] {
  const entries = dataset.similar?.[slug] ?? [];
  const out: HydratedSimilarTool[] = [];
  for (const entry of entries) {
    const tool = getTool(entry.slug);
    if (!tool) continue;
    out.push({
      tool,
      score: entry.score,
      reasons: entry.reasons,
    });
    if (out.length >= limit) break;
  }
  return out;
}

export function getPairedTools(slug: string, limit = 4): HydratedPairedTool[] {
  const entries = dataset.pairedWith?.[slug] ?? [];
  const out: HydratedPairedTool[] = [];
  for (const entry of entries) {
    const tool = getTool(entry.slug);
    if (!tool) continue;
    out.push({
      tool,
      stage: entry.stage,
      handoff: entry.handoff,
      handoffZh: entry.handoffZh,
    });
    if (out.length >= limit) break;
  }
  return out;
}

export function getToolNeighbors(slug: string): {
  similar: HydratedSimilarTool[];
  pairedWith: HydratedPairedTool[];
} {
  return {
    similar: getSimilarTools(slug, 6),
    pairedWith: getPairedTools(slug, 4),
  };
}
