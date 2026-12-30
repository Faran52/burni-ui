import { QRCode } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { createStage, one } from '../utils/lookUtils.ts';

const stage = createStage();

const ROOT = '.burni-qr-code';
const FRAME = '.burni-qr-code__frame';

const code = (
  <QRCode
    value="https://burni.dev"
    label="Opens burni.dev"
    size={200}
  />
);

const side = (selector: string): number[] => {
  const element = one(selector);
  const { width, height } = element.getBoundingClientRect();
  const sides = [width, height];

  return sides;
};

describe('QRCode', () => {
  it('is as large as it is told, and no larger in a wide box', async () => {
    await stage.draw(code);

    const root = side(ROOT);
    const frame = side(FRAME);

    expect(root).toEqual([200, 200]);
    expect(frame).toEqual([200, 200]);
  });

  it('shrinks whole into a narrow box', async () => {
    stage.host().style.width = '120px';

    await stage.draw(code);

    const root = side(ROOT);
    const frame = side(FRAME);

    expect(root).toEqual([120, 120]);
    expect(frame).toEqual([120, 120]);
  });

  it('is black on white', async () => {
    await stage.draw(code);

    const root = one(ROOT);
    const pattern = one(`${FRAME} path`);
    const { backgroundColor } = getComputedStyle(root);
    const { fill } = getComputedStyle(pattern);

    expect(backgroundColor).toBe('rgb(255, 255, 255)');
    expect(fill).toBe('rgb(0, 0, 0)');
  });

  it('shows where its quiet zone ends on a white page', async () => {
    document.documentElement.dataset.theme = 'light';

    await stage.draw(code);

    const { boxShadow } = getComputedStyle(one(ROOT));

    delete document.documentElement.dataset.theme;

    expect(boxShadow).toBe('rgba(0, 0, 0, 0.12) 0px 0px 0px 1px');
  });
});
