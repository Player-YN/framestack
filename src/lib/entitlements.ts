import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import type Stripe from "stripe";
import { getPlan, type PlanId } from "@/lib/plans";

type Entitlement = {
  sessionId: string;
  customerId: string | null;
  email: string | null;
  subscriptionId: string | null;
  plan: PlanId;
  status: "active";
  mode: "test";
  recordedAt: string;
};
type Store = { processedEvents: string[]; entitlements: Record<string, Entitlement> };
let pending: Promise<unknown> = Promise.resolve();

/** Demo only: single-process serialized, atomic JSON writes. Replace with a DB transaction. */
export function recordEntitlement(event: Stripe.Event): Promise<"recorded" | "duplicate" | "ignored"> {
  const result = pending.then(async () => {
    if (event.livemode || !["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(event.type)) return "ignored" as const;
    const session = event.data.object as Stripe.Checkout.Session;
    const plan = getPlan(session.metadata?.plan);
    if (session.livemode || session.metadata?.product !== "framestack-agent-access" || !plan ||
        session.payment_status !== "paid" || session.status !== "complete" || session.mode !== plan.mode ||
        session.currency !== "usd" || session.amount_total !== plan.amount) return "ignored" as const;
    const file = path.resolve(process.env.STRIPE_ENTITLEMENTS_FILE || path.join(process.cwd(), "data/stripe/entitlements.json"));
    let store: Store;
    try { store = JSON.parse(await readFile(file, "utf8")); } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      store = { processedEvents: [], entitlements: {} };
    }
    if (store.processedEvents.includes(event.id)) return "duplicate" as const;
    store.entitlements[session.id] = {
      sessionId: session.id,
      customerId: typeof session.customer === "string" ? session.customer : session.customer?.id ?? null,
      email: session.customer_details?.email ?? session.customer_email,
      subscriptionId: typeof session.subscription === "string" ? session.subscription : session.subscription?.id ?? null,
      plan: plan.id,
      status: "active",
      mode: "test",
      recordedAt: new Date().toISOString(),
    };
    store.processedEvents.push(event.id);
    await mkdir(path.dirname(file), { recursive: true });
    const temporary = `${file}.${crypto.randomUUID()}.tmp`;
    await writeFile(temporary, JSON.stringify(store, null, 2) + "\n", { mode: 0o600 });
    await rename(temporary, file);
    return "recorded" as const;
  });
  pending = result.catch(() => {});
  return result;
}
