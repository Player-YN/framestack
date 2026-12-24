/**
 * Pinned-Paid + Randomized-Organic hero carousel selector.
 *
 * - Paid sponsor slides (`pinnedSlides`) stay strictly locked at indices `0..k-1`
 *   in their original order on both SSR and client mount (zero LCP flash on paid slot 0).
 * - Remaining slots (`k..slotCount-1`) draw from `organicPool`:
 *   - `shuffle: false` (default for SSR & initial hydration): deterministic first N items
 *     so React SSR/hydration output matches 100% with zero mismatch.
 *   - `shuffle: true` (client `useEffect` mount): unbiased Fisher-Yates shuffle over
 *     `organicPool`, deduplicated against `pinnedSlides`.
 */

export function fisherYatesShuffle<T>(
  items: readonly T[],
  rng: () => number = Math.random,
): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const raw = rng();
    const clamped = Number.isFinite(raw) ? Math.min(Math.max(raw, 0), 0.999999999999) : 0;
    const j = Math.floor(clamped * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function selectCarouselSlides<T extends { id: string }>(
  pinnedSlides: readonly T[],
  organicPool: readonly T[],
  slotCount = 5,
  options?: { shuffle?: boolean; rng?: () => number },
): T[] {
  const target = Math.max(0, Math.floor(slotCount));
  if (target === 0) return [];

  const pinned: T[] = [];
  const seen = new Set<string>();

  for (const slide of pinnedSlides) {
    if (pinned.length >= target) break;
    if (seen.has(slide.id)) continue;
    seen.add(slide.id);
    pinned.push(slide);
  }

  const remaining = target - pinned.length;
  if (remaining <= 0) return pinned;

  const dedupedOrganic: T[] = [];
  for (const slide of organicPool) {
    if (seen.has(slide.id)) continue;
    seen.add(slide.id);
    dedupedOrganic.push(slide);
  }

  const orderedOrganic = options?.shuffle
    ? fisherYatesShuffle(dedupedOrganic, options.rng)
    : dedupedOrganic;

  return [...pinned, ...orderedOrganic.slice(0, remaining)];
}
