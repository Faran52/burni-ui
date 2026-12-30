import { Stack, type StackProps } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { createStage, one } from '../utils/lookUtils.ts';

const stage = createStage();

const STACK = '.burni-stack';
const GAPS = [
  'xs',
  'sm',
  'md',
  'lg',
] as const;
const ALIGNS = [
  'start',
  'center',
  'end',
  'stretch',
] as const;
const EVERY_GAP = [undefined, ...GAPS];
const EVERY_ALIGN = [undefined, ...ALIGNS];
const WRAPS = [undefined, true];
const HALF = { minWidth: '120px' };
const WIDE = { width: '900px' };
const BOUND = {
  display: 'flex',
  width: '200px',
};
const SHORT = {
  minWidth: '40px',
  minHeight: '20px',
};
const TALL = {
  minWidth: '80px',
  minHeight: '60px',
};

const draw = async (props: Partial<StackProps> = {}): Promise<void> => {
  await stage.draw(
    <Stack {...props}>
      <div className="short" style={SHORT} />
      <div className="tall" style={TALL} />
    </Stack>,
  );
};

const boxOf = (selector: string): DOMRect => {
  return one(selector).getBoundingClientRect();
};

describe('Stack', () => {
  it('is a column until it is told to be a row, with one gap per step', async () => {
    const gaps: number[][] = [];

    for (const gap of EVERY_GAP) {
      await draw({ gap });

      const down = boxOf('.tall').top - boxOf('.short').bottom;

      await draw({
        gap,
        direction: 'row',
      });

      const along = boxOf('.tall').left - boxOf('.short').right;

      gaps.push([down, along]);
    }

    expect(gaps).toEqual([
      [14, 14],
      [4, 4],
      [8, 8],
      [14, 14],
      [22, 22],
    ]);
  });

  it('stands a column child where it is told, and fills the width when it is not', async () => {
    const places: number[][] = [];

    for (const align of EVERY_ALIGN) {
      await draw({ align });

      const { left, width } = boxOf('.short');

      places.push([left - boxOf(STACK).left, width]);
    }

    expect(places).toEqual([
      [0, 600],
      [0, 40],
      [280, 40],
      [560, 40],
      [0, 600],
    ]);
  });

  it('stands a row child where it is told, and in the middle when it is not', async () => {
    const places: number[][] = [];

    for (const align of EVERY_ALIGN) {
      await draw({
        align,
        direction: 'row',
      });

      const { top, height } = boxOf('.short');

      places.push([top - boxOf(STACK).top, height]);
    }

    expect(places).toEqual([
      [20, 20],
      [0, 20],
      [20, 20],
      [40, 20],
      [0, 60],
    ]);
  });

  it('runs a row on to the next line only when it may', async () => {
    const lines: boolean[] = [];

    for (const wrap of WRAPS) {
      await stage.draw(
        <div style={BOUND}>
          <Stack direction="row" wrap={wrap}>
            <div className="first" style={HALF}>One</div>
            <div className="second" style={HALF}>Two</div>
          </Stack>
        </div>,
      );

      const next = boxOf('.second').top > boxOf('.first').top;

      lines.push(next);
    }

    expect(lines).toEqual([false, true]);
  });

  it('keeps a column in one line, though it may wrap', async () => {
    await stage.draw(
      <Stack wrap>
        <div />
      </Stack>,
    );

    const { flexWrap } = getComputedStyle(one(STACK));

    expect(flexWrap).toBe('nowrap');
  });

  it('is no wider than its container, whatever it holds', async () => {
    await stage.draw(
      <div style={BOUND}>
        <Stack>
          <div style={WIDE}>Wide</div>
        </Stack>
      </div>,
    );

    const { width } = boxOf(STACK);

    expect(width).toBe(200);
  });

  it('says how it is laid out, and takes a class, an id and data of its own', async () => {
    await draw({
      'direction': 'row',
      'gap': 'xs',
      'id': 'tools',
      'className': 'mine',
      'data-area': 'tools',
    });

    const stack = one(STACK);
    const {
      direction,
      gap,
      area,
    } = stack.dataset;
    const data = [
      direction,
      gap,
      area,
    ];
    const mine = stack.classList.contains('mine');

    expect(data).toEqual([
      'row',
      'xs',
      'tools',
    ]);

    expect(stack.id).toBe('tools');
    expect(mine).toBe(true);
  });
});
