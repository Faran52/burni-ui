import { noop } from 'es-toolkit';

export interface GlassSize {
  readonly width: number;
  readonly height: number;
}

export interface GlassShape extends GlassSize {
  // Clockwise from the top left, as CSS has them.
  readonly corners: readonly [number, number, number, number];
  // How far in from the edge the glass is curved. Past it the pane is flat and moves nothing.
  readonly bezel: number;
  readonly curve: number;
  // Drawn finer than the page where the bend is tight, or it shows its steps.
  readonly detail: number;
}

const NEUTRAL = 127.5;
const OPAQUE = 255;
const CHANNELS = 4;

const PANEL = {
  bezel: 18,
  curve: 1.6,
  detail: 1,
  // How far inside the rim shows, at the edge itself.
  reach: 38,
  // A little rounder than the corner it follows, as the bend of a real rim is.
  round: 1.25,
};

const maps = new Map<string, string>();

// Red says how far a point is read from sideways, green how far up or down.
const paint = (data: Uint8ClampedArray, shape: GlassShape): void => {
  const {
    width,
    height,
    corners: [
      topLeft,
      topRight,
      bottomRight,
      bottomLeft,
    ],
    bezel,
    curve,
    detail,
  } = shape;
  const columns = width * detail;
  const rows = height * detail;

  for (let index = 0; index < data.length; index += CHANNELS) {
    const pixel = index / CHANNELS;
    const column = pixel % columns;
    const row = Math.floor(pixel / columns);
    const x = (column + 1 / 2) / detail - width / 2;
    const y = (row + 1 / 2) / detail - height / 2;
    const top = column < columns / 2 ? topLeft : topRight;
    const bottom = column < columns / 2 ? bottomLeft : bottomRight;
    const radius = row < rows / 2 ? top : bottom;
    const across = Math.abs(x) - width / 2 + radius;
    const down = Math.abs(y) - height / 2 + radius;
    const beside = Math.max(across, 0);
    const beyond = Math.max(down, 0);
    const round = Math.hypot(beside, beyond);
    const inside = Math.max(across, down);
    const depth = Math.max(0, radius - round - Math.min(inside, 0));
    const push = NEUTRAL * Math.max(0, 1 - depth / bezel) ** curve;
    // Straight in from the nearest side, or toward the middle of the corner's own circle.
    const sideways = round > 0 ? beside / round : Number(across > down);
    const upright = round > 0 ? beyond / round : Number(across <= down);

    data.set([
      NEUTRAL - Math.sign(x) * sideways * push,
      NEUTRAL - Math.sign(y) * upright * push,
      NEUTRAL,
      OPAQUE,
    ], index);
  }
};

// Drawn once for each shape.
export const glassMap = (shape: GlassShape): string | undefined => {
  const key = JSON.stringify(shape);
  const known = maps.get(key);

  if (known !== undefined) {
    return known;
  }

  const canvas = document.createElement('canvas');

  canvas.width = shape.width * shape.detail;
  canvas.height = shape.height * shape.detail;

  const context = canvas.getContext('2d');

  if (context === null) {
    return undefined;
  }

  const image = context.createImageData(canvas.width, canvas.height);

  paint(image.data, shape);
  context.putImageData(image, 0, 0);

  const map = canvas.toDataURL();

  maps.set(key, map);

  return map;
};

// Safari and Firefox take no SVG filter on a backdrop, and drop the blur along with it.
const bendsBackdrops = (): boolean => {
  return navigator.userAgent.includes('Chrome/');
};

const cornersOf = (panel: HTMLElement, limit: number): GlassShape['corners'] => {
  const {
    borderTopLeftRadius,
    borderTopRightRadius,
    borderBottomRightRadius,
    borderBottomLeftRadius,
  } = getComputedStyle(panel);

  const rounded = (corner: string): number => {
    const radius = Number.parseFloat(corner) * PANEL.round;

    return Math.min(radius, limit);
  };

  const corners: GlassShape['corners'] = [
    rounded(borderTopLeftRadius),
    rounded(borderTopRightRadius),
    rounded(borderBottomRightRadius),
    rounded(borderBottomLeftRadius),
  ];

  return corners;
};

const panelBend = (panel: HTMLElement): string | undefined => {
  const { offsetWidth: width, offsetHeight: height } = panel;
  const limit = Math.min(width, height) / 2;

  if (limit === 0) {
    return undefined;
  }

  const bezel = Math.min(PANEL.bezel, limit);
  const map = glassMap({
    width,
    height,
    corners: cornersOf(panel, limit),
    bezel,
    curve: PANEL.curve,
    detail: PANEL.detail,
  });

  if (map === undefined) {
    return undefined;
  }

  const box = `x="0" y="0" width="${String(width)}" height="${String(height)}"`;
  const units = 'filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"';
  const scale = String(2 * PANEL.reach * bezel / PANEL.bezel);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"><filter id="bend" ${box} ${units}>`
    + `<feImage href="${map}" ${box} preserveAspectRatio="none" result="map"/>`
    + `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>`
    + '</filter></svg>';

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}#bend")`;
};

// Bends what is behind a glass panel round its edge, at whatever size the panel takes.
export const bendGlass = (panel: HTMLElement): (() => void) => {
  if (!bendsBackdrops()) {
    return noop;
  }

  const resize = new ResizeObserver(() => {
    const bend = panelBend(panel);

    if (bend !== undefined) {
      panel.style.setProperty('--glass-bend', bend);
    }
  });

  resize.observe(panel);

  return () => {
    resize.disconnect();
    panel.style.removeProperty('--glass-bend');
  };
};
