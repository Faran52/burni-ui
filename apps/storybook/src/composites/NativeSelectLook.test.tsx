import { type ListOption, NativeSelect } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  all,
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const CONTROL = '.burni-select__control';

const OPTIONS: readonly ListOption[] = [
  {
    value: 'a',
    label: 'Alpha',
  },
  {
    value: 'b',
    label: 'Beta',
    disabled: true,
  },
];

const inGroup = (value: string, group: string): ListOption => {
  const option: ListOption = {
    value,
    label: value,
    group,
  };

  return option;
};

const labels = (): string[] => {
  return all(`${CONTROL} option`)
    .map((option) => {
      return option.textContent;
    });
};

const chosen = (): string | undefined => {
  return document.querySelector<HTMLSelectElement>(CONTROL)?.value;
};

const barred = (): string[] => {
  return all(`${CONTROL} option:disabled`)
    .map((option) => {
      return option.textContent;
    });
};

describe('NativeSelect', () => {
  it('offers its placeholder only while nothing is chosen, dimmer than a value', async () => {
    await stage.draw(
      <NativeSelect
        label="Letter"
        options={OPTIONS}
        value={null}
        onValueChange={vi.fn()}
      />,
    );

    const empty = labels();
    const emptyValue = chosen();
    const closed = barred();
    const [quiet] = styles(CONTROL, 'color');

    await stage.draw(
      <NativeSelect
        label="Letter"
        options={OPTIONS}
        value="a"
        onValueChange={vi.fn()}
      />,
    );

    const filled = labels();
    const value = chosen();
    const [loud] = styles(CONTROL, 'color');

    expect(empty).toEqual([
      'Choose',
      'Alpha',
      'Beta',
    ]);

    expect(emptyValue).toBe('');
    expect(closed).toEqual(['Choose', 'Beta']);
    expect(filled).toEqual(['Alpha', 'Beta']);
    expect(value).toBe('a');
    expect(quiet).not.toBe(loud);
  });

  it('has two heights, and says which', async () => {
    await stage.draw(
      <NativeSelect
        label="Letter"
        options={OPTIONS}
        value="a"
        onValueChange={vi.fn()}
      />,
    );

    const { offsetHeight: usual } = one(CONTROL);
    const { size: md } = one('.burni-select').dataset;

    await stage.draw(
      <NativeSelect
        label="Letter"
        options={OPTIONS}
        value="a"
        onValueChange={vi.fn()}
        size="sm"
      />,
    );

    const { offsetHeight: small } = one(CONTROL);
    const { size: sm } = one('.burni-select').dataset;

    expect(small).toBeLessThan(usual);
    expect([md, sm]).toEqual(['md', 'sm']);
  });

  it('dims and stops when disabled', async () => {
    await stage.draw(
      <NativeSelect
        label="Letter"
        options={OPTIONS}
        value="a"
        onValueChange={vi.fn()}
      />,
    );

    const [ready] = styles(CONTROL, 'opacity');
    const open = all(`${CONTROL}:disabled`);

    await stage.draw(
      <NativeSelect
        label="Letter"
        options={OPTIONS}
        value="a"
        onValueChange={vi.fn()}
        disabled
      />,
    );

    const [dim] = styles(CONTROL, 'opacity');
    const shut = all(`${CONTROL}:disabled`);

    expect(open).toHaveLength(0);
    expect(shut).toHaveLength(1);
    expect([ready, dim]).toEqual(['1', '0.5']);
  });

  it('rings and flags an error, and draws its hint or error only when it has one', async () => {
    await stage.draw(
      <NativeSelect
        label="Letter"
        options={OPTIONS}
        value="a"
        onValueChange={vi.fn()}
      />,
    );

    const { offsetHeight: bare } = one('.burni-select');
    const notes = all('.burni-field__hint, .burni-field__error');
    const [calm] = styles(CONTROL, 'box-shadow');
    const { invalid: valid } = one('.burni-select').dataset;

    await stage.draw(
      <NativeSelect
        label="Letter"
        options={OPTIONS}
        value="a"
        onValueChange={vi.fn()}
        hint="Any one"
      />,
    );

    await still('.burni-field__fold');

    const { offsetHeight: hinted, textContent: hint } = one('.burni-select');

    await stage.draw(
      <NativeSelect
        label="Letter"
        options={OPTIONS}
        value="a"
        onValueChange={vi.fn()}
        error="Pick one"
      />,
    );

    const { textContent: error } = one('.burni-select');
    const [ringed] = styles(CONTROL, 'box-shadow');
    const { invalid } = one('.burni-select').dataset;

    expect(notes).toHaveLength(0);
    expect(hinted).toBeGreaterThan(bare);
    expect(hint).toContain('Any one');
    expect(error).toContain('Pick one');
    expect(ringed).not.toBe(calm);
    expect([valid, invalid]).toEqual([undefined, '']);
  });

  it('names its groups, even one that comes up twice', async () => {
    const complain = vi.spyOn(console, 'error');
    const twice = [
      inGroup('a', 'Greek'),
      inGroup('b', 'Latin'),
      inGroup('c', 'Greek'),
    ];

    await stage.draw(
      <NativeSelect
        label="Letter"
        options={twice}
        value="a"
        onValueChange={vi.fn()}
      />,
    );

    const groups = all('optgroup')
      .map((group) => {
        return group.getAttribute('label');
      });
    const complaints = complain.mock.calls.length;

    complain.mockRestore();

    expect(groups).toEqual([
      'Greek',
      'Latin',
      'Greek',
    ]);

    expect(complaints).toBe(0);
  });

  it('keeps its mark from a reader', async () => {
    await stage.draw(
      <NativeSelect
        label="Letter"
        options={OPTIONS}
        value="a"
        onValueChange={vi.fn()}
      />,
    );

    const hidden = one('.burni-select__mark').getAttribute('aria-hidden');

    expect(hidden).toBe('true');
  });
});
