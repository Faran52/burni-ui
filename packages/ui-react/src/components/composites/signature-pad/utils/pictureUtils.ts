import { PAD_HEIGHT, PAD_WIDTH } from '../constants.ts';

const VIEW_BOX = `0 0 ${String(PAD_WIDTH)} ${String(PAD_HEIGHT)}`;

// An SVG the size of the pad, in black on nothing, as a data URL. No strokes is no picture.
export const pictureOf = (strokes: readonly string[]): string => {
  if (strokes.length === 0) {
    return '';
  }

  const paths = strokes
    .map((stroke) => {
      return `<path d="${stroke}"/>`;
    })
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW_BOX}">${paths}</svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};
