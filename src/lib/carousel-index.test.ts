import assert from "node:assert/strict";
import test from "node:test";
import { carouselActiveIndex } from "./carousel-index.ts";

/** 12 cards, 400px, 20px gap, 16px track padding. Matches the desktop showcase. */
function track(clientWidth: number) {
  const offsets = Array.from({ length: 12 }, (_, i) => 16 + i * 420);
  const rights = offsets.map((offset) => offset + 400);
  const scrollWidth = 5052;
  return { offsets, rights, clientWidth, scrollWidth };
}

test("start of the track is slide 1", () => {
  const t = track(1196);
  assert.equal(carouselActiveIndex(t.offsets, t.rights, 0, t.clientWidth, t.scrollWidth), 0);
});

test("a mid-track snap reports that card, not the end", () => {
  const t = track(1196);
  assert.equal(carouselActiveIndex(t.offsets, t.rights, 2100, t.clientWidth, t.scrollWidth), 5);
});

test("End on a wide desktop is the last slide, not the last start-aligned snap", () => {
  const t = track(1196);
  const max = t.scrollWidth - t.clientWidth;
  // The old bug: mandatory snap-start rested on card 10 (index 9) and the
  // counter stopped at 10/12 while the last card was still clipped.
  assert.equal(carouselActiveIndex(t.offsets, t.rights, 3780, t.clientWidth, t.scrollWidth), 9);
  assert.equal(carouselActiveIndex(t.offsets, t.rights, max, t.clientWidth, t.scrollWidth), 11);
});

test("a position within 32px of the scroll end still counts as the last slide", () => {
  const t = track(1275);
  const max = t.scrollWidth - t.clientWidth;
  assert.equal(carouselActiveIndex(t.offsets, t.rights, max - 20, t.clientWidth, t.scrollWidth), 11);
});
