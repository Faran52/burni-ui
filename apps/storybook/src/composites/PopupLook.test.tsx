import {
  Autocomplete,
  Listbox,
  Material,
  Menu,
  Select,
  type SelectOption,
} from '@burni-ui/react';
import { type FC, useState } from 'react';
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
  still,
  styles,
} from '../utils/lookUtils.ts';

const ROWS = { length: 30 };

const OPTIONS: readonly SelectOption[] = Array.from(ROWS, (_, index) => {
  const label = `Row ${String(index)}`;

  const option: SelectOption = {
    value: label,
    label,
  };

  return option;
});

const NESTED = [
  {
    value: 'more',
    label: 'More',
    items: OPTIONS,
  },
];

// Away from both edges of the window, which would push the panel off its corner.
const ROOM = { marginInline: 100 };

const DIRECTIONS = [
  'ltr',
  'rtl',
] as const;

const PANEL = '.burni-menu:not(.burni-menu__sub)';

const stage = createStage();

const Choice: FC = () => {
  const [value, setValue] = useState<string | null>(null);

  return (
    <Select
      label="Row"
      placeholder="Pick"
      options={OPTIONS}
      value={value}
      onValueChange={setValue}
    />
  );
};

const Search: FC = () => {
  const [typed, setTyped] = useState('');
  const found = OPTIONS
    .filter((option) => {
      return option.label.includes(typed);
    });

  return (
    <Autocomplete
      label="Row"
      options={found}
      value={null}
      onValueChange={vi.fn()}
      onInputChange={setTyped}
    />
  );
};

const running = (selector: string): number => {
  return one(selector)
    .getAnimations()
    .length;
};

describe('the look of what opens from a control', () => {
  it('trades the chosen label for the last one, and only once one is chosen', async () => {
    await stage.draw(<Choice />);

    const [first] = styles('.burni-select__value', 'animation-name');

    await userEvent.click(one('.burni-select__control'));

    await expect.poll(() => {
      return one('.burni-listbox').contains(document.activeElement);
    }).toBe(true);

    await userEvent.keyboard('{Home}{Enter}');

    await expect.poll(() => {
      return one('.burni-select__value').textContent;
    }).toBe('Row 0');

    const [arriving] = styles('.burni-select__value', 'animation-name');

    expect(first).toBe('none');
    expect(arriving).not.toBe('none');
    expect(one('.burni-select__left').textContent).toBe('Pick');

    await still('.burni-select__left');

    const [gone] = styles('.burni-select__left', 'opacity');

    expect(gone).toBe('0');
  });

  it('eases a list to its new height, and takes its first one at once', async () => {
    await stage.draw(<Search />);
    await userEvent.type(one('input'), 'Row');
    await still('.burni-listbox');

    const { offsetHeight: tall } = one('.burni-listbox');

    await userEvent.keyboard(' 29');

    await expect.poll(() => {
      return running('.burni-listbox');
    }).toBeGreaterThan(0);

    const { offsetHeight: between } = one('.burni-listbox');

    await still('.burni-listbox');

    const { offsetHeight: short } = one('.burni-listbox');

    expect(tall).toBeGreaterThan(short);
    expect(between).toBeGreaterThan(short);
  });

  it('turns back from where it is when the results change on the way', async () => {
    await stage.draw(<Search />);
    await userEvent.type(one('input'), 'Row');
    await still('.burni-listbox');

    const { offsetHeight: tall } = one('.burni-listbox');

    await userEvent.keyboard(' 29');

    await expect.poll(() => {
      return running('.burni-listbox');
    }).toBeGreaterThan(0);

    await userEvent.keyboard('{Backspace}{Backspace}');

    await expect.poll(() => {
      return running('.burni-listbox');
    }).toBeGreaterThan(1);

    const [effect] = one('.burni-listbox')
      .getAnimations()
      .map((animation) => {
        return animation.effect;
      })
      .filter((found) => {
        return found instanceof KeyframeEffect;
      })
      .toReversed();
    const [from] = effect?.getKeyframes() ?? [];
    const start = Number.parseFloat(String(from?.height));

    expect(start).toBeGreaterThan(0);
    expect(start).toBeLessThan(tall);
  });

  it('fades the rows of a long list and keeps its well still', async () => {
    await stage.draw(
      <Listbox
        label="Row"
        options={OPTIONS}
        value={[]}
        onValueChange={vi.fn()}
      />,
    );

    const [mask] = styles('.burni-listbox__content', 'mask-image');
    const [well] = styles('.burni-listbox__well', 'mask-image');

    expect(mask).toContain('linear-gradient');
    expect(well).toBe('none');
  });

  it('rings the well of a list that the keyboard is in', async () => {
    await stage.draw(
      <Listbox
        label="Row"
        options={OPTIONS}
        value={[]}
        onValueChange={vi.fn()}
      />,
    );

    const [before] = styles('.burni-listbox__well', 'outline-style');

    await userEvent.keyboard('{Tab}');

    const [after] = styles('.burni-listbox__well', 'outline-style');

    expect(before).toBe('none');
    expect(after).toBe('solid');
  });

  it.each(DIRECTIONS)('grows a menu from the corner by its trigger in %s', async (dir) => {
    await stage.draw(
      <Material dir={dir}>
        <div style={ROOM}>
          <Menu
            trigger="Open"
            items={NESTED}
            onSelect={vi.fn()}
          />
        </div>
      </Material>,
    );

    await userEvent.click(one('button'));
    await still(PANEL);

    const { offsetWidth } = one(PANEL);
    const [origin] = styles(PANEL, 'transform-origin');

    const side = dir === 'rtl' ? 'right' : 'left';
    const panel = one(PANEL).getBoundingClientRect();
    const button = one('button').getBoundingClientRect();

    expect(panel[side]).toBeCloseTo(button[side], 0);

    const [way] = styles('.burni-menu__into', 'rotate');

    expect(way).toBe(dir === 'rtl' ? '180deg' : '0deg');
    expect(origin).toBe(dir === 'rtl' ? `${String(offsetWidth)}px 0px` : '0px 0px');
  });
});
