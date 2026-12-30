import {
  Material,
  ProgressLinear,
  type ProgressLinearProps,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const TRACK = '.burni-progress__track';
const RANGE = '.burni-progress__range';
const TALL = { height: '200px' };

const draw = async (props: Partial<ProgressLinearProps> = {}): Promise<void> => {
  await stage.draw(
    <div style={TALL}>
      <ProgressLinear
        label="Upload"
        value={25}
        {...props}
      />
    </div>,
  );
};

// Grown to its value, since the bar eases between them.
const settle = async (): Promise<void> => {
  await expect.poll(() => {
    return one(RANGE).getAnimations().length;
  }).toBe(0);
};

const size = (): number[] => {
  const { offsetWidth, offsetHeight } = one(RANGE);

  const box = [offsetWidth, offsetHeight];

  return box;
};

describe('ProgressLinear', () => {
  it('fills from the start when it lies down', async () => {
    await draw();
    await settle();

    const track = one(TRACK).getBoundingClientRect();
    const range = one(RANGE).getBoundingClientRect();

    expect([track.width, track.height]).toEqual([600, 6]);
    expect([range.width, range.height]).toEqual([150, 6]);
    expect(range.left).toBe(track.left);
  });

  it('fills from the foot when it stands', async () => {
    await draw({
      orientation: 'vertical',
      label: undefined,
    });

    await settle();

    const track = one(TRACK).getBoundingClientRect();
    const range = one(RANGE).getBoundingClientRect();
    const [property] = styles(RANGE, 'transition-property');

    expect([track.width, track.height]).toEqual([6, 200]);
    expect([range.width, range.height]).toEqual([6, 50]);
    expect(range.bottom).toBe(track.bottom);
    expect(property).toBe('height');
  });

  it('turns colour once it is done, and not before', async () => {
    await draw({ value: 99 });

    const [going] = styles(RANGE, 'background-color');

    await draw({ value: 100 });

    const [done] = styles(RANGE, 'background-color');

    expect(done).not.toBe(going);
  });

  it('sweeps along its own axis while it cannot say how far it is', async () => {
    await draw();

    const [still] = styles(RANGE, 'animation-name');

    await draw({ value: null });

    const [along] = styles(RANGE, 'animation-name');

    await expect.poll(size).toEqual([330, 6]);

    await draw({
      value: null,
      orientation: 'vertical',
      label: undefined,
    });

    const [down] = styles(RANGE, 'animation-name');

    await expect.poll(size).toEqual([6, 110]);

    expect(still).toBe('none');
    expect(along).not.toBe('none');
    expect(down).not.toBe('none');
    expect(down).not.toBe(along);
  });

  it('glides the way the page reads, and downwards in either', async () => {
    const direction = async (props: Partial<ProgressLinearProps>): Promise<string | undefined> => {
      await stage.draw(
        <Material dir="rtl">
          <ProgressLinear
            label="Upload"
            value={null}
            {...props}
          />
        </Material>,
      );

      const [way] = styles(RANGE, 'animation-direction');

      return way;
    };

    const along = await direction({});
    const down = await direction({ orientation: 'vertical' });

    await draw({ value: null });

    const [western] = styles(RANGE, 'animation-direction');

    expect(along).toBe('reverse');
    expect(down).toBe('normal');
    expect(western).toBe('normal');
  });

  it('gives its head no room when there is nothing in it to see', async () => {
    await draw({ showValue: true });

    const [row] = styles('.burni-progress__head', 'display');
    const { offsetWidth: drawn } = one('.burni-progress__label');

    await draw({ hideLabel: true });

    const { offsetWidth: hidden } = one('.burni-progress__label');
    const top = one(TRACK).getBoundingClientRect().top - one('.burni-progress').getBoundingClientRect().top;

    await draw({ label: undefined });

    const heads = all('.burni-progress__head');

    await draw({
      label: undefined,
      showValue: true,
    });

    const labels = all('.burni-progress__label');

    expect(row).toBe('flex');
    expect(drawn).toBeGreaterThan(1);
    expect(hidden).toBe(1);
    expect(top).toBe(0);
    expect(heads).toHaveLength(0);
    expect(labels).toHaveLength(0);
  });
});
