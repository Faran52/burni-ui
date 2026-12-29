export interface LensSize {
  readonly width: number;
  readonly height: number;
}

// Drawn finer than the page, or the bend shows its steps.
const DETAIL = 4;
// How much of the radius is curved. Past it the glass is flat and moves nothing.
const BEZEL = 0.42;
const CURVE = 1.6;
const NEUTRAL = 127.5;
const OPAQUE = 255;
const CHANNELS = 4;

const maps = new Map<string, string>();

export const lensPill = ({ width, height }: LensSize): string => {
  const box = `width='${String(width)}' height='${String(height)}'`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' ${box}><rect ${box} rx='${String(height / 2)}'/></svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

// Red says how far a point is read from sideways, green how far up or down.
const paint = (data: Uint8ClampedArray, { width, height }: LensSize): void => {
  const radius = height / 2;
  const columns = width * DETAIL;
  const farthest = width - radius;

  for (let index = 0; index < data.length; index += CHANNELS) {
    const pixel = index / CHANNELS;
    const x = (pixel % columns + 1 / 2) / DETAIL;
    const y = (Math.floor(pixel / columns) + 1 / 2) / DETAIL;
    const nearest = Math.min(Math.max(x, radius), farthest);
    const across = x - nearest;
    const down = y - radius;
    const reach = Math.hypot(across, down);
    const inward = (radius - reach) / (radius * BEZEL);
    const depth = Math.min(1, Math.max(0, inward));
    const push = NEUTRAL * (1 - depth) ** CURVE / Math.max(reach, 1);

    data.set([
      NEUTRAL - across * push,
      NEUTRAL - down * push,
      NEUTRAL,
      OPAQUE,
    ], index);
  }
};

// Drawn when a knob is first held, and once for each size.
export const lensMap = (size: LensSize): string | undefined => {
  const key = `${String(size.width)}x${String(size.height)}`;
  const known = maps.get(key);

  if (known !== undefined) {
    return known;
  }

  const canvas = document.createElement('canvas');

  canvas.width = size.width * DETAIL;
  canvas.height = size.height * DETAIL;

  const context = canvas.getContext('2d');

  if (context === null) {
    return undefined;
  }

  const image = context.createImageData(canvas.width, canvas.height);

  paint(image.data, size);
  context.putImageData(image, 0, 0);

  const map = canvas.toDataURL();

  maps.set(key, map);

  return map;
};
