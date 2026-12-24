import type { FulfillPlanId } from "./stripe-prices";

export interface GitHubDispatchResult {
  ok: boolean;
  status?: number;
  reason?: string;
}

export interface FulfillPaidOrderPayload {
  orderId: string;
  sessionId: string;
  sku: FulfillPlanId;
  livemode: boolean;
  dryRun: boolean;
  oto?: boolean;
}

export interface UpdateToolPrPayload {
  slug: string;
  senderEmail: string;
  subject: string;
  inboundHash: string;
}

export async function triggerRepositoryDispatch(options: {
  eventType: string;
  clientPayload: Record<string, unknown>;
  owner?: string;
  repo?: string;
  token?: string;
  fetchImpl?: typeof fetch;
}): Promise<GitHubDispatchResult> {
  const token = options.token?.trim() || process.env.GITHUB_DISPATCH_TOKEN?.trim();
  if (!token) {
    return { ok: false, reason: "GITHUB_DISPATCH_TOKEN not configured" };
  }
  const owner = options.owner?.trim() || process.env.GITHUB_REPO_OWNER?.trim() || "Player-YN";
  const repo = options.repo?.trim() || process.env.GITHUB_REPO_NAME?.trim() || "framestack";
  const fetchImpl = options.fetchImpl ?? fetch;

  const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/dispatches`;
  try {
    const res = await fetchImpl(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
        "User-Agent": "framestack-cloud-fulfillment",
      },
      body: JSON.stringify({
        event_type: options.eventType,
        client_payload: options.clientPayload,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (res.status === 204 || res.ok) {
      return { ok: true, status: res.status };
    }
    const text = await res.text().catch(() => "");
    console.error("[framestack] github repository_dispatch failed", {
      eventType: options.eventType,
      owner,
      repo,
      status: res.status,
      body: text.slice(0, 300),
    });
    return { ok: false, status: res.status, reason: `GitHub responded HTTP ${res.status}` };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[framestack] github repository_dispatch error", {
      eventType: options.eventType,
      owner,
      repo,
      message,
    });
    return { ok: false, reason: message };
  }
}

export async function dispatchFulfillPaidOrder(
  payload: FulfillPaidOrderPayload,
  fetchImpl?: typeof fetch,
): Promise<GitHubDispatchResult> {
  return triggerRepositoryDispatch({
    eventType: "fulfill_paid_order",
    clientPayload: {
      orderId: payload.orderId,
      sessionId: payload.sessionId,
      sku: payload.sku,
      livemode: payload.livemode,
      dryRun: payload.dryRun,
      oto: Boolean(payload.oto),
    },
    fetchImpl,
  });
}

export async function dispatchUpdateToolPr(
  payload: UpdateToolPrPayload,
  fetchImpl?: typeof fetch,
): Promise<GitHubDispatchResult> {
  return triggerRepositoryDispatch({
    eventType: "update_tool_pr",
    clientPayload: { ...payload },
    fetchImpl,
  });
}
