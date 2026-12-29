import {
  IconButton,
  type IconButtonProps,
  Material,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const BUTTON = '.burni-icon-button';
const MARK = '.mark';
const TIP = '[role="tooltip"]';
const TIERS = ['chrome', 'flat'] as const;
const VARIANTS = [
  'primary',
  'subtle',
  'destructive',
  'ghost',
] as const;
const SIZES = ['sm', undefined] as const;
const SIDES = ['top', 'bottom'] as const;
const NARROW = {
  display: 'flex',
  width: '20px',
};

let drawn = 0;

const draw = async (props: Partial<IconButtonProps> = {}, tier: 'chrome' | 'flat' = 'chrome'): Promise<void> => {
  drawn += 1;

  await stage.draw(
    <Material key={drawn} tier={tier}>
      <IconButton label="Pin" {...props}>
        <svg
          className="mark"
          width="12"
          height="12"
        />
      </IconButton>
    </Material>,
  );
};

const lookOf = (): string => {
  const looks = [
    'background-image',
    'background-color',
    'box-shadow',
    'color',
  ]
    .map((property) => {
      return styles(BUTTON, property)[0];
    });

  return looks.join(' | ');
};

const centreOf = (selector: string): number[] => {
  const {
    left,
    top,
    width,
    height,
  } = one(selector).getBoundingClientRect();

  const x = left + (width / 2);
  const y = top + (height / 2);

  const centre = [x, y];

  return centre;
};

describe('IconButton', () => {
  it('is a square in either size, with its mark in the middle', async () => {
    const boxes: number[][] = [];

    for (const size of SIZES) {
      await draw({ size });

      const { offsetWidth, offsetHeight } = one(BUTTON);
      const mark = centreOf(MARK);
      const button = centreOf(BUTTON);

      boxes.push([offsetWidth, offsetHeight]);
      expect(mark).toEqual(button);
    }

    expect(boxes).toEqual([[28, 28], [36, 36]]);
  });

  it('stays a square where there is no room for it', async () => {
    await stage.draw(
      <div style={NARROW}>
        <IconButton label="Pin">x</IconButton>
      </div>,
    );

    const { offsetWidth } = one(BUTTON);

    expect(offsetWidth).toBe(36);
  });

  it('is a ghost until it is told which variant to be', async () => {
    const looks = new Set<string>();

    for (const variant of VARIANTS) {
      await draw({ variant });
      looks.add(lookOf());
    }

    const ghost = lookOf();

    await draw();

    const unset = lookOf();

    expect(looks.size).toBe(4);
    expect(unset).toBe(ghost);
  });

  it.each(TIERS)('looks held down on %s only while it is on', async (tier) => {
    await draw({}, tier);

    const action = lookOf();

    await draw({ pressed: false }, tier);

    const off = lookOf();

    await draw({ pressed: true }, tier);

    const on = lookOf();
    const [fill] = styles(BUTTON, 'background-color');
    const [shadow] = styles(BUTTON, 'box-shadow');

    expect(off).toBe(action);
    expect(on).not.toBe(off);
    expect(fill).not.toBe('rgba(0, 0, 0, 0)');
    expect(shadow).not.toBe('none');
  });

  it('answers a pointer while it is on, and still looks held down', async () => {
    await draw({ pressed: true });

    const [rest] = styles(BUTTON, 'background-color');
    const [held] = styles(BUTTON, 'box-shadow');

    await userEvent.hover(one(BUTTON));

    await expect.poll(() => {
      return styles(BUTTON, 'background-color')[0];
    }).not.toBe(rest);

    const [shadow] = styles(BUTTON, 'box-shadow');
    const [image] = styles(BUTTON, 'background-image');

    expect(shadow).toBe(held);
    expect(image).toBe('none');
  });

  it('reddens when what it does destroys', async () => {
    await draw();

    const [quiet] = styles(BUTTON, 'color');

    await draw({ intent: 'destructive' });

    const [warning] = styles(BUTTON, 'color');

    expect(warning).not.toBe(quiet);
  });

  it('spins in place of its mark while it is busy, at the same size', async () => {
    await draw();

    const idle = all('.burni-button__busy');

    await draw({ busy: true });

    const { offsetWidth } = one(BUTTON);

    await still('.burni-button__label');

    const [label] = styles('.burni-button__label', 'opacity');
    const [spinnerX, spinnerY] = centreOf('.burni-button__busy');
    const [x, y] = centreOf(BUTTON);

    expect(idle).toHaveLength(0);
    expect(offsetWidth).toBe(36);
    expect(label).toBe('0');
    expect(spinnerX).toBeCloseTo(x ?? NaN, 0);
    expect(spinnerY).toBeCloseTo(y ?? NaN, 0);
  });

  it('shows its name on the side it was given', async () => {
    const { style } = stage.host();

    style.paddingTop = '100px';

    for (const placement of SIDES) {
      await draw({ placement });
      await userEvent.hover(one(BUTTON));

      await expect.poll(() => {
        return all(TIP)
          .map((tip) => {
            return tip.dataset.placement;
          });
      }).toEqual([placement]);

      await expect.poll(() => {
        const [, tip] = centreOf(TIP);
        const [, button] = centreOf(BUTTON);

        return (tip ?? NaN) < (button ?? NaN) ? 'top' : 'bottom';
      }).toBe(placement);

      await userEvent.unhover(one(BUTTON));
    }
  });
});
