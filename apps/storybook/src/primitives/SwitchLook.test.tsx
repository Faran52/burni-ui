import {
  Checkbox,
  Material,
  type MaterialTier,
  Switch,
  type SwitchProps,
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
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const TRACK = '.burni-switch';
const RAIL = '.burni-switch__rail';

const draw = async (props: Partial<SwitchProps> = {}): Promise<void> => {
  await stage.draw(
    <Switch
      label="Sync"
      checked
      onCheckedChange={vi.fn()}
      {...props}
    />,
  );
};

const sizeOf = (selector: string): readonly number[] => {
  const { offsetWidth, offsetHeight } = one(selector);

  const size: readonly number[] = [offsetWidth, offsetHeight];

  return size;
};

describe('Switch', () => {
  it('is a whole track with its name for a reader only, or drawn beside it', async () => {
    await draw({
      className: 'mine',
      hideLabel: true,
    });

    const bare = sizeOf('.mine');
    const hidden = sizeOf('.burni-switch__name');
    const mine = all('.mine');

    await draw();

    const labelled = sizeOf(TRACK);
    const { left } = one('.burni-switch__text').getBoundingClientRect();
    const { right } = one(TRACK).getBoundingClientRect();

    expect(bare).toEqual([44, 20]);
    expect(labelled).toEqual([44, 20]);
    expect(hidden).toEqual([1, 1]);
    expect(left - right).toBe(10);
    expect(mine).toHaveLength(1);
  });

  it('keeps its reason apart from its name', async () => {
    await draw({
      reason: 'Set by your team',
    });

    const { right } = one('.burni-switch__name').getBoundingClientRect();
    const { left } = one('.burni-field__hint').getBoundingClientRect();

    expect(left - right).toBe(8);
  });

  it('draws its hint though its name is hidden, as far from the track as a name is', async () => {
    await draw({
      hint: 'Runs at night',
      hideLabel: true,
    });

    const { left, height } = one('.burni-field__hint').getBoundingClientRect();
    const { right } = one(TRACK).getBoundingClientRect();

    expect(height).toBeGreaterThan(10);
    expect(left - right).toBe(10);
  });

  it('rings its track when the keyboard reaches it', async () => {
    await draw();

    const [before] = styles(TRACK, 'outline-style');

    await userEvent.tab();

    await expect.poll(() => {
      return styles(TRACK, 'outline-style')[0];
    }).toBe('solid');

    expect(before).toBe('none');
  });

  it('dims while it is busy or held, and says why it is held', async () => {
    await draw();

    const opacities = styles(TRACK, 'opacity');
    const quiet = all('.burni-field__hint, .burni-field__error');

    await draw({ busy: true });
    opacities.push(...styles(TRACK, 'opacity'));

    await draw({
      reason: 'Set by your team',
      error: 'Not saved',
    });

    opacities.push(...styles(TRACK, 'opacity'));

    const notes = all('.burni-field__hint, .burni-field__error')
      .map((note) => {
        return note.textContent;
      });

    expect(opacities).toEqual([
      '1',
      '0.5',
      '0.5',
    ]);

    expect(quiet).toHaveLength(0);
    expect(notes).toEqual(['Set by your team', 'Not saved']);
  });

  it('is edged its own way on flat', async () => {
    await draw();

    const [glass] = styles(RAIL, 'box-shadow');

    await stage.draw(
      <Material key="flat" tier="flat">
        <Switch
          label="Sync"
          checked
          onCheckedChange={vi.fn()}
        />
      </Material>,
    );

    const [flat] = styles(RAIL, 'box-shadow');

    expect(flat).not.toBe(glass);
  });

  it('has the red edge of the other controls while it is invalid, on and off, and on flat', async () => {
    const edges = async (tier: MaterialTier, checked: boolean): Promise<readonly string[]> => {
      await stage.draw(
        <Material key={`${tier}-${String(checked)}`} tier={tier}>
          <Checkbox
            label="Agree"
            checked={false}
            onCheckedChange={vi.fn()}
            invalid
          />
          <Switch
            label="Sync"
            checked={checked}
            onCheckedChange={vi.fn()}
            invalid
          />
        </Material>,
      );

      return styles(`.burni-checkbox__box, ${RAIL}`, 'box-shadow');
    };

    const glassOn = await edges('chrome', true);
    const glassOff = await edges('chrome', false);
    const flatOn = await edges('flat', true);
    const flatOff = await edges('flat', false);

    const pairs = [
      glassOn,
      glassOff,
      flatOn,
      flatOff,
    ];

    for (const [box, rail] of pairs) {
      expect(rail).toContain('inset');
      expect(rail).toBe(box);
    }
  });

  it('draws its hint beside the name, and dims while it is disabled', async () => {
    await draw({
      hint: 'Runs at night',
      disabled: true,
    });

    const { textContent } = one('.burni-field__hint');
    const [opacity] = styles(TRACK, 'opacity');

    expect(textContent).toBe('Runs at night');
    expect(opacity).toBe('0.5');
  });
});
