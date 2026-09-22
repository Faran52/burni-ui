/*
 * Shared by Select and Autocomplete, which want the same panel.
 *
 * Fixed, because the panel is portalled to the body while the page scrolls under it: absolute
 * positions it once against the document and it drifts the moment anything moves.
 */
export const LIST_POSITIONING = {
  sameWidth: true,
  gutter: 6,
  strategy: 'fixed',
} as const;
