/**
 * Which snap-carousel slide should read as current.
 * Offsets and right edges are the cards' absolute offsetLeft / offsetLeft+width.
 * The last slide counts once it is fully inside the scrollport, or the scroller
 * is within 32px of the maximum — End on a wide desktop used to rest on an
 * earlier snap-start (10/12) because the final card could not align to the start.
 */
export function carouselActiveIndex(
  offsets: readonly number[],
  rights: readonly number[],
  scrollLeft: number,
  clientWidth: number,
  scrollWidth: number,
): number {
  const count = offsets.length;
  if (count === 0) return 0;
  const maxScroll = scrollWidth - clientWidth;
  const lastRight = rights[count - 1] ?? 0;
  if (scrollLeft + clientWidth >= lastRight - 2 || maxScroll - scrollLeft <= 32) return count - 1;
  let nearest = 0;
  let smallest = Infinity;
  const origin = offsets[0] ?? 0;
  for (let index = 0; index < count; index++) {
    const distance = Math.abs((offsets[index] ?? 0) - origin - scrollLeft);
    if (distance < smallest) {
      smallest = distance;
      nearest = index;
    }
  }
  return nearest;
}
