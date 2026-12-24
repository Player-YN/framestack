import assert from "node:assert/strict";
import { test } from "node:test";
import { fisherYatesShuffle, selectCarouselSlides } from "./carousel-shuffle.ts";

interface SlideStub {
  id: string;
  sponsored?: boolean;
}

function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

const organicPool: SlideStub[] = Array.from({ length: 28 }, (_, i) => ({
  id: `organic-${i + 1}`,
}));

test("deterministic SSR mode locks pinned slides at 0..k-1 and fills remaining slots in order", () => {
  const pinned: SlideStub[] = [
    { id: "sponsor-1", sponsored: true },
    { id: "sponsor-2", sponsored: true },
  ];
  const first = selectCarouselSlides(pinned, organicPool, 5);
  const second = selectCarouselSlides(pinned, organicPool, 5, { shuffle: false });

  assert.deepEqual(first, second);
  assert.deepEqual(
    first.map((s) => s.id),
    ["sponsor-1", "sponsor-2", "organic-1", "organic-2", "organic-3"],
  );
});

test("client shuffle keeps pinned paid slides strictly locked at 0..k-1 while randomizing organic slots", () => {
  const pinned: SlideStub[] = [
    { id: "sponsor-alpha", sponsored: true },
    { id: "sponsor-beta", sponsored: true },
  ];
  const seenOrganicSignatures = new Set<string>();

  for (let seed = 1; seed <= 25; seed++) {
    const picked = selectCarouselSlides(pinned, organicPool, 5, {
      shuffle: true,
      rng: makeRng(seed),
    });
    assert.equal(picked.length, 5);
    assert.equal(picked[0]?.id, "sponsor-alpha");
    assert.equal(picked[1]?.id, "sponsor-beta");

    const ids = picked.map((s) => s.id);
    assert.equal(new Set(ids).size, 5, "no duplicate slide IDs");
    for (const org of picked.slice(2)) {
      assert.equal(org.id.startsWith("organic-"), true);
    }
    seenOrganicSignatures.add(ids.slice(2).join(","));
  }

  assert.ok(seenOrganicSignatures.size >= 10, "Fisher-Yates shuffle should diversify organic slides across seeds");
});

test("handles 0 pinned slides, deduplication against pinned, overflow pinned, and non-mutation", () => {
  const originalPool = organicPool.slice();

  const noPinned = selectCarouselSlides([], organicPool, 5, { shuffle: true, rng: makeRng(42) });
  assert.equal(noPinned.length, 5);
  assert.equal(new Set(noPinned.map((s) => s.id)).size, 5);
  assert.deepEqual(organicPool, originalPool, "must not mutate organicPool");

  const overlapPinned: SlideStub[] = [{ id: "organic-1", sponsored: true }];
  const deduped = selectCarouselSlides(overlapPinned, organicPool, 5, { shuffle: false });
  assert.deepEqual(
    deduped.map((s) => s.id),
    ["organic-1", "organic-2", "organic-3", "organic-4", "organic-5"],
  );

  const manyPinned: SlideStub[] = Array.from({ length: 7 }, (_, i) => ({ id: `p-${i + 1}`, sponsored: true }));
  const capped = selectCarouselSlides(manyPinned, organicPool, 5, { shuffle: true, rng: makeRng(7) });
  assert.deepEqual(
    capped.map((s) => s.id),
    ["p-1", "p-2", "p-3", "p-4", "p-5"],
  );

  const empty = selectCarouselSlides([], [], 5, { shuffle: true });
  assert.deepEqual(empty, []);

  const shuffled = fisherYatesShuffle([1, 2, 3, 4, 5], makeRng(99));
  assert.equal(shuffled.length, 5);
  assert.deepEqual([...shuffled].sort((a, b) => a - b), [1, 2, 3, 4, 5]);
});
