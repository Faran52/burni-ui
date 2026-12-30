import { type Color, parse } from '@zag-js/color-picker';
import { attempt } from 'es-toolkit';

const BARE_HEX = /^[\da-f]{3,8}$/;

// Nothing for text that is no colour.
export const readColor = (text: string, alpha: boolean): Color | null => {
  const typed = text
    .trim()
    .toLowerCase();
  const [, color] = attempt(() => {
    const parsed = parse(BARE_HEX.test(typed) ? `#${typed}` : typed);
    const opaque = parsed.toString('hex');

    return alpha ? parsed : parse(opaque);
  });

  return color;
};

export const writeColor = (color: Color): string => {
  const format = color.getChannelValue('alpha') < 1 ? 'hexa' : 'hex';

  return color
    .toString(format)
    .toLowerCase();
};
