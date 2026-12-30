import {
  Autocomplete,
  Dialog,
  Input,
  Listbox,
  Material,
  Menu,
  Popover,
  Select,
  type SelectOption,
} from '@burni-ui/react';
import { type FC, useState } from 'react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import { holdHalfway } from './utils/holdUtils.ts';
import {
  all,
  createStage,
  one,
  still,
  styles,
} from './utils/lookUtils.ts';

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

const rowCount = (): number => {
  return document.querySelectorAll('[role="option"]').length;
};

afterEach(() => {
  vi.restoreAllMocks();
});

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

  it('eases a list to its new height, and turns back from where it is', async () => {
    const held = holdHalfway();

    await stage.draw(<Search />);
    await userEvent.type(one('input'), 'Row');
    await expect.poll(rowCount).toBe(30);

    const { offsetHeight: tall } = one('.burni-listbox');
    const atFirst = held.length;

    await userEvent.keyboard(' 29');
    await expect.poll(rowCount).toBe(1);

    await expect.poll(() => {
      return held.length;
    }).toBeGreaterThan(0);

    const { offsetHeight: between } = one('.burni-listbox');
    const before = held.length;

    await userEvent.keyboard('{Backspace}');

    await expect.poll(() => {
      return held.length;
    }).toBeGreaterThan(before);

    const [from] = held
      .slice(before)
      .map(({ effect }) => {
        return effect instanceof KeyframeEffect ? effect.getKeyframes()[0]?.height : undefined;
      });

    held
      .forEach((animation) => {
        animation.finish();
      });

    expect(atFirst).toBe(0);
    expect(between).toBeLessThan(tall);
    expect(from).toBe(`${String(between)}px`);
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

  it.each(['flat', 'chrome'] as const)('takes the edge of its wells from the %s it was opened from', async (tier) => {
    const field = (
      <Input
        label="Name"
        value=""
        onValueChange={vi.fn()}
      />
    );

    await stage.draw(
      <Material tier={tier}>
        {field}
        <Popover title="Rename" trigger="Rename">{field}</Popover>
        <Dialog
          open
          title="Rename"
          onClose={vi.fn()}
        >
          {field}
        </Dialog>
      </Material>,
    );

    await expect.poll(() => {
      return all('.burni-field__shell');
    }).toHaveLength(3);

    const edges = styles('.burni-field__shell', '--sink-edge');
    const distinct = new Set(edges);

    expect(distinct.size).toBe(1);
    expect(edges[0]?.includes('1px 2px')).toBe(tier === 'chrome');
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
