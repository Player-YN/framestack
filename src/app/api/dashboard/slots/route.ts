import { getSlotAvailabilityMatrix } from "@/lib/sponsors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Live Sponsorship Slot Matrix API:
 * - 2 sitewide Featured slots (`featured-1`, `featured-2`)
 * - 1 Global Top Ribbon slot (`ribbon`)
 * - All 11 named Category Hub slots (`category:<hub>`)
 * Merges active & held rows from Neon when `DATABASE_URL` is configured,
 * or serves live static status from `sponsors.json` immediately.
 */
export async function GET() {
  const matrix = await getSlotAvailabilityMatrix(new Date());
  return Response.json(matrix, {
    headers: {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
    },
  });
}
