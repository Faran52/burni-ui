import { Material } from '@components/layout/material/Material.tsx';
import { render } from '@testing-library/react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Lens } from './Lens.tsx';

const size = { width: 20, height: 10 };
const held = (
  <Lens
    size={size}
    held
    flat={false}
  >
    Scene
  </Lens>
);

const bend = (): string => {
  return document.querySelector('.burni-lens__scene')?.getAttribute('style') ?? '';
};

describe('Lens', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('bends what is under it, and not where the page asks for no refraction', () => {
    const context = {
      createImageData: (width: number, height: number) => {
        const image = { data: new Uint8ClampedArray(width * height * 4) };

        return image;
      },
      putImageData: vi.fn(),
    } as unknown as CanvasRenderingContext2D;

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,');

    const { unmount } = render(held);
    const usual = bend();

    unmount();
    render(<Material refraction={false}>{held}</Material>);

    const plain = bend();

    expect(usual).toContain('url(');
    expect(plain).toContain('none');
  });
});
