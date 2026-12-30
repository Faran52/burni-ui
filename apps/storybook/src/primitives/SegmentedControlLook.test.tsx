import {
  Material,
  SegmentedControl,
  type SegmentedControlProps,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

type Letter = 'a' | 'b';

const stage = createStage();

const ROOT = '.burni-segmented';
const OPTION = '.burni-segmented__option';
const THUMB = '.burni-segmented__thumb';
const OPTIONS: SegmentedControlProps<Letter>['options'] = [
  {
    value: 'a',
    label: 'Alpha',
  },
  {
    value: 'b',
    label: 'Be',
  },
];

const control = (props: Partial<SegmentedControlProps<Letter>> = {}) => {
  // Zag measures the thumb on mount, so each kind of control is a new one.
  return (
    <SegmentedControl
      key={String(props.animated)}
      label="Letters"
      options={OPTIONS}
      value="a"
      onValueChange={vi.fn()}
      {...props}
    />
  );
};

const drawFlat = async (props: Partial<SegmentedControlProps<Letter>> = {}): Promise<void> => {
  await stage.draw(<Material key="flat" tier="flat">{control(props)}</Material>);
};

describe('SegmentedControl', () => {
  it('fills what is chosen, or lays a thumb under it, never both', async () => {
    await stage.draw(control({ animated: false }));

    const [still, plain] = styles(OPTION, 'background-color');
    const [ink, faint] = styles(OPTION, 'color');
    const thumbs = [all(THUMB).length];

    await stage.draw(control({ animated: true }));

    await expect.poll(() => {
      const fills = new Set(styles(OPTION, 'background-color'));

      return fills.size;
    }).toBe(1);

    thumbs.push(all(THUMB).length);

    // The machine measures the option a frame late, then travels there.
    await expect.poll(() => {
      const thumb = one(THUMB).getBoundingClientRect();
      const chosen = one(OPTION).getBoundingClientRect();

      const offsets = [Math.round(thumb.left - chosen.left), Math.round(thumb.width - chosen.width)];

      return offsets;
    }).toEqual([0, 0]);

    expect(still).not.toBe(plain);
    expect(ink).not.toBe(faint);
    expect(thumbs).toEqual([0, 1]);
  });

  it('slides its thumb to a new choice without being asked to', async () => {
    await stage.draw(control());

    await expect.poll(() => {
      return one(THUMB).offsetWidth;
    }).toBeGreaterThan(0);

    const { offsetLeft: from } = one(THUMB);

    await stage.draw(control({ value: 'b' }));

    await expect.poll(() => {
      return one(THUMB).getAnimations().length;
    }).toBeGreaterThan(0);

    await still(THUMB);

    const { offsetLeft: to } = one(THUMB);
    const [, second] = all(OPTION);

    expect(from).toBeLessThan(to);
    expect(to).toBe(second?.offsetLeft);
  });

  it('takes the shadow off the fill and the thumb on flat', async () => {
    await stage.draw(control({ animated: false }));

    const [fill] = styles(OPTION, 'box-shadow');

    await drawFlat();

    const [flatFill] = styles(OPTION, 'box-shadow');

    await stage.draw(control({ animated: true }));

    const [thumb] = styles(THUMB, 'box-shadow');

    await drawFlat({ animated: true });

    const [flatThumb] = styles(THUMB, 'box-shadow');

    expect(fill).not.toBe('none');
    expect(thumb).not.toBe('none');
    expect([flatFill, flatThumb]).toEqual(['none', 'none']);
  });

  it('hugs its options, or shares the whole width between them', async () => {
    await stage.draw(control({ animated: false }));

    const { offsetWidth: hugged } = one(ROOT);

    await stage.draw(control({ fill: true }));

    const { offsetWidth: filled } = one(ROOT);
    const widths = new Set(all(OPTION)
      .map((option) => {
        return option.offsetWidth;
      }));

    expect(hugged).toBeLessThan(200);
    expect(filled).toBe(600);
    expect(widths.size).toBe(1);
  });

  it('rings the option the keyboard is on', async () => {
    await stage.draw(control({ animated: false }));
    await userEvent.tab();

    await expect.poll(() => {
      return styles(OPTION, 'outline-style');
    }).toEqual(['solid', 'none']);
  });

  it('dims its labels when disabled and keeps the fill', async () => {
    await stage.draw(control({ animated: false }));

    const [ready] = styles(OPTION, 'color');
    const [fill] = styles(OPTION, 'background-color');

    await stage.draw(control({
      animated: false,
      disabled: true,
    }));

    await expect.poll(() => {
      return styles(OPTION, 'color')[0];
    }).not.toBe(ready);

    const [kept] = styles(OPTION, 'background-color');

    expect(kept).toBe(fill);
  });
});
