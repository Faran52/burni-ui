import { parse } from '@zag-js/color-picker';

// What the browser's own colour input falls back to.
export const BLACK = parse('#000000');

export const POSITIONING = {
  placement: 'bottom-start',
  gutter: 6,
  strategy: 'fixed',
} as const;
