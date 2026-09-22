import { range } from 'es-toolkit';

export type PageSlot = number | typeof GAP;

export const GAP = 'gap';

// Inclusive of both ends, which `range` is not.
const run = (from: number, to: number): readonly number[] => {
  return range(from, to + 1);
};

/**
 * The window of page numbers, with a gap standing in for the run that is not drawn.
 *
 * First and last are always present, because they are the two pages a reader looks for by name.
 * Everything between them is the current page and `siblings` either side.
 *
 * THE COUNT IS CONSTANT, and that is the point of the rewrite. It used to be whatever the
 * arithmetic produced: four slots on page one, five on page two, seven in the middle. The bar
 * changed width every time it was used, so the numbers moved out from under the pointer that was
 * clicking them. The ends carry a longer run of numbers now rather than a gap they do not need.
 */
export const pageWindow = (
  page: number,
  pages: number,
  siblings: number,
): readonly PageSlot[] => {
  // First, a gap, the current page and its siblings, a gap, last.
  const total = siblings * 2 + 5;

  if (pages <= total) {
    return run(1, pages);
  }

  const leftGap = page - siblings > 2;
  const rightGap = page + siblings < pages - 1;
  // Whatever is left once the far end and its gap are accounted for.
  const edge = total - 2;

  if (!leftGap && rightGap) {
    return [...run(1, edge), GAP, pages];
  }

  if (leftGap && !rightGap) {
    return [1, GAP, ...run(pages - edge + 1, pages)];
  }

  if (!leftGap && !rightGap) {
    return run(1, pages);
  }

  return [1, GAP, ...run(page - siblings, page + siblings), GAP, pages];
};
