/**
 * Build-safe lazy Neon Postgres + Drizzle ORM singleton.
 *
 * CRITICAL INVARIANTS (per vercel-storage skill):
 * - NEVER call `neon(process.env.DATABASE_URL!)` at module top level (breaks `next build` when env is unset).
 * - NEVER wrap the DB client in a JavaScript `Proxy`.
 * - Always guard optional DB features with `isDbConfigured()`.
 */
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "@/db/schema";

export type FrameStackDb = NeonHttpDatabase<typeof schema>;

let _sql: NeonQueryFunction<false, false> | null = null;
let _db: FrameStackDb | null = null;
let _cachedUrl: string | null = null;

function resolveDatabaseUrl(): string | null {
  const raw =
    process.env.DATABASE_URL?.trim() ||
    process.env.POSTGRES_URL?.trim() ||
    "";
  return raw.length > 0 ? raw : null;
}

/** True when a Neon/Postgres connection string is present in the environment. */
export function isDbConfigured(): boolean {
  return resolveDatabaseUrl() !== null;
}

/** Lazily creates and returns the raw Neon HTTP SQL tagged-template client. */
export function getSql(): NeonQueryFunction<false, false> {
  const url = resolveDatabaseUrl();
  if (!url) {
    throw new Error(
      "DATABASE_URL is not configured. Provision Neon via `vercel install neon` and pull `.env.local`.",
    );
  }
  if (!_sql || _cachedUrl !== url) {
    _sql = neon(url);
    _db = drizzle(_sql, { schema });
    _cachedUrl = url;
  }
  return _sql;
}

/** Lazily creates and returns the typed Drizzle ORM instance bound to `src/db/schema.ts`. */
export function getDb(): FrameStackDb {
  const url = resolveDatabaseUrl();
  if (!url) {
    throw new Error(
      "DATABASE_URL is not configured. Provision Neon via `vercel install neon` and pull `.env.local`.",
    );
  }
  if (!_db || _cachedUrl !== url) {
    _sql = neon(url);
    _db = drizzle(_sql, { schema });
    _cachedUrl = url;
  }
  return _db;
}

/** Test helper to clear cached connection between environment changes. */
export function resetDbClientForTests(): void {
  _sql = null;
  _db = null;
  _cachedUrl = null;
}
