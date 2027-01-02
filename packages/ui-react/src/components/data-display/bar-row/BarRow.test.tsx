import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { noop } from 'es-toolkit';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Material } from '../../layout/material/Material.tsx';

import {
  BarRow,
  type BarRowItem,
  type BarRowProps,
} from './BarRow.tsx';

const rows = [
  {
    key: 'cc',
    label: 'claude-code',
    value: 1284,
  },
  {
    key: 'cx',
    label: 'codex',
    value: 337,
  },
];

const FIGURES = [100, 25];
const SHIFT = /translateX\((?<extent>[^)]+)\)/u;
const NO_ROWS: readonly BarRowItem[] = [];

const fillsOf = (
  figures: readonly number[],
  props: Partial<BarRowProps> = {},
  dir: 'ltr' | 'rtl' = 'ltr',
): (string | undefined)[] => {
  const shown = figures
    .map((value, index) => {
      const row: BarRowItem = {
        key: String(index),
        label: `row ${String(index)}`,
        value,
      };

      return row;
    });

  render(
    <Material dir={dir}>
      <BarRow
        rows={shown}
        label="Usage"
        formatValue={String}
        {...props}
      />
    </Material>,
  );

  const fills = [...document.querySelectorAll('.burni-bar__fill')];

  return fills
    .map((fill) => {
      const style = String(fill.getAttribute('style'));
      const shift = SHIFT.exec(style);

      return shift?.groups?.extent;
    });
};

describe('BarRow', () => {
  it('names the list, and never formats a figure it did not measure', () => {
    render(
      <BarRow
        rows={rows}
        label="Usage"
        formatValue={(v) => {
          return `${String(v)} turns`;
        }}
      />,
    );

    const usageList = screen.getByRole('list', { name: 'Usage' });

    expect(usageList).not.toBeNull();

    const turnsText = screen.getByText('1284 turns');

    expect(turnsText).not.toBeNull();
  });

  it.each([
    [
      'the largest value present',
      {},
      [
        '0%',
        '-75%',
      ],
    ],
    [
      'the ceiling it is given',
      { max: 200 },
      [
        '-50%',
        '-87.5%',
      ],
    ],
  ] as const)('fills each bar against %s', (_, props, drawn) => {
    const fills = fillsOf(FIGURES, props);

    expect(fills).toEqual(drawn);
  });

  it('fills from the right, right to left', () => {
    const fills = fillsOf(FIGURES, {}, 'rtl');

    expect(fills).toEqual(['0%', '75%']);
  });

  it('draws no mark beside a label that has none', () => {
    fillsOf(FIGURES);

    const mark = document.querySelector('.burni-bar__qualifier');

    expect(mark).toBeNull();
  });

  it('leaves every bar empty where every figure is nothing', () => {
    const fills = fillsOf([0, 0]);

    expect(fills).toEqual(['-100%', '-100%']);
  });

  it('draws an empty list rather than failing when there is nothing to rank', () => {
    render(
      <BarRow
        rows={NO_ROWS}
        label="Tokens by agent"
        formatValue={String}
      />,
    );

    const listitems = screen.queryAllByRole('listitem');

    expect(listitems).toHaveLength(0);
  });

  describe('a label that is cut', () => {
    beforeEach(() => {
      vi.stubGlobal('ResizeObserver', class {
        readonly #measure: (entries: readonly ResizeObserverEntry[]) => void;

        constructor(measure: (entries: readonly ResizeObserverEntry[]) => void) {
          this.#measure = measure;
        }

        observe(): void {
          this.#measure([]);
        }

        disconnect = noop;
      });

      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100);
    });

    afterEach(() => {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    });

    it('takes the focus, and says the whole of it in a tooltip', async () => {
      vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(101);
      fillsOf([1]);

      const user = userEvent.setup();

      await user.tab();

      const tooltip = await screen.findByRole('tooltip');

      expect(document.activeElement?.textContent).toBe('row 0');
      expect(tooltip.textContent).toBe('row 0');
    });

    it('is plain text, with no tooltip, where it just fits', () => {
      vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(100);
      fillsOf([1]);

      const tooltip = document.querySelector('.burni-tooltip');
      const tabStop = screen.getByText('row 0').getAttribute('tabindex');

      expect(tooltip).toBeNull();
      expect(tabStop).toBeNull();
    });
  });
});
