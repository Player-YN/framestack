import {
  boolean,
  char,
  customType,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * Custom Drizzle column type for pgvector `halfvec(256)` (float16 L2-normalized Matryoshka vectors).
 * Requires `CREATE EXTENSION IF NOT EXISTS vector;` on Neon Postgres.
 */
export const halfvec = customType<{
  data: number[];
  driverData: string;
  config: { dimensions?: number };
}>({
  dataType(config) {
    return `halfvec(${config?.dimensions ?? 256})`;
  },
  toDriver(value: number[]): string {
    return `[${value.join(",")}]`;
  },
  fromDriver(value: string): number[] {
    if (!value) return [];
    const trimmed = value.trim().replace(/^\[|\]$/g, "");
    if (!trimmed) return [];
    return trimmed.split(",").map(Number);
  },
});

/* ---------------- 1. Founders & Tool Claims ---------------- */

export const founders = pgTable("founders", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 200 }).notNull().unique(),
  name: varchar("name", { length: 120 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
});

export const toolClaims = pgTable(
  "tool_claims",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    founderId: uuid("founder_id")
      .notNull()
      .references(() => founders.id, { onDelete: "cascade" }),
    toolSlug: text("tool_slug").notNull(),
    verifiedDomain: varchar("verified_domain", { length: 253 }).notNull(),
    verificationMethod: varchar("verification_method", { length: 24 }).notNull(),
    verifyNonce: varchar("verify_nonce", { length: 64 }),
    status: varchar("status", { length: 16 }).notNull(),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("tool_claims_founder_slug_uidx").on(t.founderId, t.toolSlug),
    index("tool_claims_slug_status_idx").on(t.toolSlug, t.status),
  ],
);

export const authMagicLinks = pgTable(
  "auth_magic_links",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tokenHash: char("token_hash", { length: 64 }).notNull().unique(),
    email: varchar("email", { length: 200 }).notNull(),
    toolSlug: text("tool_slug"),
    ipHash: char("ip_hash", { length: 32 }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("auth_magic_links_expires_idx").on(t.expiresAt)],
);

export const founderSessions = pgTable(
  "founder_sessions",
  {
    id: uuid("id").primaryKey(), // matches JWT jti
    founderId: uuid("founder_id")
      .notNull()
      .references(() => founders.id, { onDelete: "cascade" }),
    ipHash: char("ip_hash", { length: 32 }).notNull(),
    uaHash: char("ua_hash", { length: 32 }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("founder_sessions_founder_expires_idx").on(t.founderId, t.expiresAt)],
);

/* ---------------- 2. Live Founder Overlays & Vector Embeddings ---------------- */

export const toolOverrides = pgTable("tool_overrides", {
  slug: text("slug").primaryKey(),
  tagline: varchar("tagline", { length: 220 }),
  taglineZh: varchar("tagline_zh", { length: 220 }),
  demoUrl: text("demo_url"),
  demoType: varchar("demo_type", { length: 24 }),
  pricingUrl: text("pricing_url"),
  logoUrl: text("logo_url"),
  promoCode: varchar("promo_code", { length: 48 }),
  promoText: varchar("promo_text", { length: 140 }),
  officialResourcesJson: jsonb("official_resources_json"),
  paidTier: varchar("paid_tier", { length: 32 }),
  adFree: boolean("ad_free").notNull().default(false),
  freeNofollow: boolean("free_nofollow").notNull().default(false),
  updatedByFounderId: uuid("updated_by_founder_id").references(() => founders.id, {
    onDelete: "set null",
  }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export interface PairedNeighborMeta {
  slug: string;
  stage: string;
  handoff: string;
  handoffZh?: string;
}

export const toolEmbeddings = pgTable("tool_embeddings", {
  slug: text("slug").primaryKey(),
  modelId: varchar("model_id", { length: 48 }).notNull().default("gemini-embedding-001"),
  contentHash: char("content_hash", { length: 64 }).notNull(),
  embedding: halfvec("embedding", { dimensions: 256 }).notNull(),
  similarSlugs: text("similar_slugs").array().notNull().default([]),
  pairedSlugs: jsonb("paired_slugs").$type<PairedNeighborMeta[]>().notNull().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ---------------- 3. Transactional Commerce & Sponsors ---------------- */

export const orders = pgTable(
  "orders",
  {
    orderId: text("order_id").primaryKey(),
    status: varchar("status", { length: 24 }).notNull(),
    sku: varchar("sku", { length: 32 }).notNull(),
    oto: boolean("oto").notNull().default(false),
    locale: varchar("locale", { length: 10 }).default("en"),
    submissionId: text("submission_id"),
    toolName: varchar("tool_name", { length: 160 }),
    website: text("website"),
    pricingUrl: text("pricing_url"),
    category: varchar("category", { length: 64 }),
    targetHub: varchar("target_hub", { length: 64 }),
    email: varchar("email", { length: 200 }).notNull(),
    mcpUrl: text("mcp_url"),
    demoUrl: text("demo_url"),
    tagline: varchar("tagline", { length: 240 }),
    promoCode: varchar("promo_code", { length: 48 }),
    stripeSessionId: text("stripe_session_id").unique(),
    stripeEventId: text("stripe_event_id"),
    livemode: boolean("livemode").notNull().default(true),
    amountTotal: integer("amount_total"),
    currency: varchar("currency", { length: 8 }),
    dispatchAttempts: integer("dispatch_attempts").notNull().default(0),
    dispatchedAt: timestamp("dispatched_at", { withTimezone: true }),
    alertedStuckAt: timestamp("alerted_stuck_at", { withTimezone: true }),
    publishedSlug: text("published_slug"),
    publishedUrls: text("published_urls").array().default([]),
    prUrl: text("pr_url"),
    riskScore: integer("risk_score"),
    lastError: text("last_error"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("orders_status_updated_idx").on(t.status, t.updatedAt),
    index("orders_email_idx").on(t.email),
  ],
);

export const sponsors = pgTable(
  "sponsors",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slot: varchar("slot", { length: 64 }).notNull(),
    toolSlug: text("tool_slug"),
    name: varchar("name", { length: 120 }).notNull(),
    url: text("url").notNull(),
    tagline: varchar("tagline", { length: 220 }).notNull(),
    taglineZh: varchar("tagline_zh", { length: 220 }),
    promoCode: varchar("promo_code", { length: 48 }),
    logoUrl: text("logo_url"),
    ctaLabel: varchar("cta_label", { length: 48 }),
    ctaLabelZh: varchar("cta_label_zh", { length: 48 }),
    contactEmail: varchar("contact_email", { length: 200 }),
    orderId: text("order_id").references(() => orders.orderId, { onDelete: "set null" }),
    stripeSessionId: text("stripe_session_id"),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    status: varchar("status", { length: 16 }).notNull(), // 'held' | 'scheduled' | 'active' | 'expired' | 'cancelled'
    holdExpiresAt: timestamp("hold_expires_at", { withTimezone: true }),
    reminderSentAt: timestamp("reminder_sent_at", { withTimezone: true }),
    roiSentAt: timestamp("roi_sent_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("sponsors_status_dates_idx").on(t.status, t.startDate, t.endDate),
    index("sponsors_slot_status_idx").on(t.slot, t.status),
  ],
);

export const stripeEvents = pgTable("stripe_events", {
  eventId: text("event_id").primaryKey(),
  type: varchar("type", { length: 64 }).notNull(),
  orderId: text("order_id"),
  sessionId: text("session_id"),
  livemode: boolean("livemode").notNull().default(true),
  processedAt: timestamp("processed_at", { withTimezone: true }).defaultNow().notNull(),
});

export const freeSubmissions = pgTable("free_submissions", {
  id: text("id").primaryKey(),
  status: varchar("status", { length: 24 }).notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  website: text("website").notNull(),
  category: varchar("category", { length: 64 }).notNull(),
  payloadJson: jsonb("payload_json").notNull(),
  email: varchar("email", { length: 200 }).notNull(),
  orderId: text("order_id"),
  prUrl: text("pr_url"),
  reviewNote: text("review_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: text("id").primaryKey(),
  email: varchar("email", { length: 200 }).notNull().unique(),
  locale: varchar("locale", { length: 10 }).default("en"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const cronMarkers = pgTable("cron_markers", {
  key: varchar("key", { length: 120 }).primaryKey(),
  payload: jsonb("payload").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ---------------- 4. Telemetry, Upvotes & Viral Stacks ---------------- */

export const analyticsDaily = pgTable(
  "analytics_daily",
  {
    day: date("day").notNull(),
    toolSlug: text("tool_slug").notNull(),
    impressions: integer("impressions").notNull().default(0),
    views: integer("views").notNull().default(0),
    outboundClicks: integer("outbound_clicks").notNull().default(0),
    pricingClicks: integer("pricing_clicks").notNull().default(0),
    sponsorImpressions: integer("sponsor_impressions").notNull().default(0),
    sponsorClicks: integer("sponsor_clicks").notNull().default(0),
    promoCopies: integer("promo_copies").notNull().default(0),
    mcpQueries: integer("mcp_queries").notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.day, t.toolSlug] }),
    index("analytics_daily_slug_day_idx").on(t.toolSlug, t.day),
    index("analytics_daily_day_idx").on(t.day),
  ],
);

export const uxEventsDaily = pgTable(
  "ux_events_daily",
  {
    day: date("day").notNull(),
    eventName: varchar("event_name", { length: 48 }).notNull(),
    locale: varchar("locale", { length: 12 }).notNull().default("en"),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.day, t.eventName, t.locale] })],
);

export const toolUpvotes = pgTable(
  "tool_upvotes",
  {
    toolSlug: text("tool_slug").notNull(),
    voterHash: char("voter_hash", { length: 32 }).notNull(),
    founderId: uuid("founder_id").references(() => founders.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.toolSlug, t.voterHash] }),
    index("tool_upvotes_slug_created_idx").on(t.toolSlug, t.createdAt),
  ],
);

export interface SavedStackStep {
  stage: string;
  slug: string;
  role: string;
  handoff?: string;
}

export const savedStacks = pgTable(
  "saved_stacks",
  {
    shortId: varchar("short_id", { length: 12 }).primaryKey(),
    title: varchar("title", { length: 120 }).notNull(),
    description: varchar("description", { length: 300 }),
    useCase: varchar("use_case", { length: 60 }),
    locale: varchar("locale", { length: 10 }).notNull().default("en"),
    toolSlugs: text("tool_slugs").array().notNull(),
    stepsJson: jsonb("steps_json").$type<SavedStackStep[]>().notNull(),
    estimatedMonthlyUsd: integer("estimated_monthly_usd"),
    source: varchar("source", { length: 16 }).notNull(), // 'user' | 'ai_recommender' | 'fork'
    forkedFrom: varchar("forked_from", { length: 12 }),
    creatorHash: char("creator_hash", { length: 32 }).notNull(),
    views: integer("views").notNull().default(0),
    clones: integer("clones").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("saved_stacks_created_idx").on(t.createdAt)],
);

/* ---------------- 5. Semantic Cache & Atomic Rate Limits ---------------- */

export const recommendCache = pgTable(
  "recommend_cache",
  {
    queryHash: char("query_hash", { length: 64 }).primaryKey(),
    normalizedQuery: text("normalized_query").notNull(),
    filtersJson: jsonb("filters_json").notNull().default({}),
    locale: varchar("locale", { length: 10 }).notNull().default("en"),
    mode: varchar("mode", { length: 16 }).notNull(), // 'search' | 'stack'
    responseJson: jsonb("response_json").notNull(),
    hitCount: integer("hit_count").notNull().default(0),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("recommend_cache_expires_idx").on(t.expiresAt)],
);

export const rateLimits = pgTable(
  "rate_limits",
  {
    bucketKey: varchar("bucket_key", { length: 120 }).primaryKey(),
    count: integer("count").notNull().default(1),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("rate_limits_expires_idx").on(t.expiresAt)],
);

export type ToolOverrideRow = typeof toolOverrides.$inferSelect;
export type SponsorRow = typeof sponsors.$inferSelect;
export type FounderRow = typeof founders.$inferSelect;
export type ToolClaimRow = typeof toolClaims.$inferSelect;
export type SavedStackRow = typeof savedStacks.$inferSelect;
export type AnalyticsDailyRow = typeof analyticsDaily.$inferSelect;
