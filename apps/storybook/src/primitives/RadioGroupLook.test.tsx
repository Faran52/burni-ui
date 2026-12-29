import { RadioGroup, type RadioGroupProps } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const OPTION = '.burni-radio-group__option';
const DOT = '.burni-radio-group__dot';
const NAME = '.burni-radio-group__name';

const OPTIONS = [
  {
    value: 'off',
    label: 'Never',
  },
  {
    value: 'daily',
    label: 'Once a day',
  },
];

const draw = async (props: Partial<RadioGroupProps> = {}): Promise<void> => {
  await stage.draw(
    <RadioGroup
      label="Digest"
      options={OPTIONS}
      value="off"
      onValueChange={vi.fn()}
      {...props}
    />,
  );
};

describe('RadioGroup', () => {
  it('rings the dot the keyboard is on', async () => {
    await draw();

    const before = styles(DOT, 'outline-style');

    await userEvent.tab();

    await expect.poll(() => {
      return styles(DOT, 'outline-style');
    }).toEqual(['solid', 'none']);

    expect(before).toEqual(['none', 'none']);
  });

  it('answers a pointer only when it can be changed', async () => {
    await draw();

    const cursors = styles(OPTION, 'cursor');
    const [rest] = styles(NAME, 'color');

    await userEvent.hover(one(OPTION));

    const [hovered] = styles(NAME, 'color');

    await draw({ readOnly: true });

    const [held] = styles(NAME, 'color');

    cursors.push(...styles(OPTION, 'cursor'));

    expect(hovered).not.toBe(rest);
    expect(held).toBe(rest);

    expect(cursors).toEqual([
      'pointer',
      'pointer',
      'default',
      'default',
    ]);
  });
});
