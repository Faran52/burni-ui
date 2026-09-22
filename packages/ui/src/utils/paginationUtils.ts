export type PageSlot = number | typeof GAP;

export const GAP = 'gap';

/**
 * The window of page numbers, with a gap standing in for the run that is not drawn.
 *
 * First and last are always present, because they are the two pages a reader looks for by name.
 * Everything between them is the current page and `siblings` either side, and a gap is only worth
 * drawing where it hides more than one page: a gap covering a single number is wider than the
 * number it replaced.
 */
export const pageWindow = (
  page: number,
  pages: number,
  siblings: number,
): readonly PageSlot[] => {
  const slots: PageSlot[] = [];
  const first = 1;
  const from = Math.max(first, page - siblings);
  const to = Math.min(pages, page + siblings);

  if (from > first) {
    slots.push(first);

    if (from > first + 1) {
      slots.push(from === first + 2 ? first + 1 : GAP);
    }
  }

  for (let n = from; n <= to; n += 1) {
    slots.push(n);
  }

  if (to < pages) {
    if (to < pages - 1) {
      slots.push(to === pages - 2 ? pages - 1 : GAP);
    }

    slots.push(pages);
  }

  return slots;
};
