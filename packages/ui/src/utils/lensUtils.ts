import { glassMap, type GlassSize } from './glassUtils.ts';

export type LensSize = GlassSize;

const RIM = {
  bezel: 3.2,
  curve: 1.5,
  detail: 4,
};

export const lensPill = ({ width, height }: LensSize): string => {
  const box = `width='${String(width)}' height='${String(height)}'`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' ${box}><rect ${box} rx='${String(height / 2)}'/></svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

export const lensMap = ({ width, height }: LensSize): string | undefined => {
  const radius = height / 2;

  return glassMap({
    width,
    height,
    corners: [
      radius,
      radius,
      radius,
      radius,
    ],
    ...RIM,
  });
};
