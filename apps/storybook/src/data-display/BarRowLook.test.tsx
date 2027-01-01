import {
  BarRow,
  type BarRowItem,
  type BarRowProps,
  Material,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  running,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const LABEL = '.burni-bar__label';
const TOOLTIP = '.burni-tooltip';
const LONG = 'mcp__calendar__list-every-calendar-of-a-workspace-with-its-owner-and-its-time-zone';
const FILL = '.burni-bar__fill';
const ROWS: readonly BarRowItem[] = [
  {
    key: 'a',
    label: 'read',
    value: 10,
    qualifier: 'mcp',
    trailing: '3 ms',
  },
  {
    key: 'b',
    label: 'write',
    value: 5,
  },
];
const PLAIN = ROWS
  .map(({
    key,
    label,
    value,
  }) => {
    const row: BarRowItem = {
      key,
      label,
      value,
    };

    return row;
  });

const draw = async (props: Partial<BarRowProps> = {}): Promise<void> => {
  await stage.draw(
    <BarRow
      label="Tools"
      rows={PLAIN}
      formatValue={String}
      {...props}
    />,
  );
};

const shares = (): number[] => {
  return all('.burni-bar__track')
    .map((track) => {
      const { left, width } = track.getBoundingClientRect();
      const { right } = track.children[0]?.getBoundingClientRect() ?? track.getBoundingClientRect();

      return Math.round(((right - left) / width) * 100);
    });
};

// The first label cut off, the second whole, at a line height that spills over by height alone.
const drawCut = async (width = 300): Promise<void> => {
  const [first, second] = PLAIN;

  if (first === undefined || second === undefined) {
    throw new Error('Two rows are needed.');
  }

  const rows: readonly BarRowItem[] = [{
    ...first,
    label: LONG,
  }, second];

  stage.host().style.width = `${String(width)}px`;
  stage.host().style.lineHeight = '0.8';

  await draw({ rows });
};

const stops = (): (string | null)[] => {
  return all(LABEL)
    .map((label) => {
      return label.getAttribute('tabindex');
    });
};

const shown = (): string[] => {
  return all(TOOLTIP)
    .filter((tooltip) => {
      return tooltip.checkVisibility();
    })
    .map((tooltip) => {
      return tooltip.textContent;
    });
};

const land = async (): Promise<void> => {
  await still(FILL);
};

describe('BarRow', () => {
  it('draws each bar at its share of the largest, with nothing moving as it opens', async () => {
    await draw();

    const moving = running(FILL);
    const drawn = shares();

    expect(moving).toEqual([]);
    expect(drawn).toEqual([100, 50]);
  });

  it('fills from the right in a page that reads that way', async () => {
    await stage.draw(
      <div dir="rtl">
        <Material dir="rtl">
          <BarRow
            label="Tools"
            rows={PLAIN}
            formatValue={String}
          />
        </Material>
      </div>,
    );

    const { left, width } = all('.burni-bar__track')[1]?.getBoundingClientRect() ?? new DOMRect();
    const { left: end } = all(FILL)[1]?.getBoundingClientRect() ?? new DOMRect();

    expect((end - left) / width).toBeCloseTo(0.5, 1);
  });

  it('slides to a new share and trades the figure, and does neither for the same ones', async () => {
    const trade = vi.spyOn(Element.prototype, 'animate');

    await draw();
    await draw({ rows: [...PLAIN] });

    const same = trade.mock.calls.length;

    await draw({ max: 20 });

    const raised = running(FILL);
    const kept = trade.mock.calls.length;

    await land();

    const end = shares();
    const changed = PLAIN
      .map((row) => {
        const grown: BarRowItem = {
          ...row,
          value: 20,
        };

        return grown;
      });

    await draw({
      max: 20,
      rows: changed,
    });

    const traded = trade.mock.contexts.length;

    trade.mockRestore();

    expect([
      same,
      kept,
      traded,
    ]).toEqual([
      0,
      0,
      2,
    ]);

    expect(raised).toEqual(['transform', 'transform']);
    expect(end).toEqual([50, 25]);
  });

  it('draws no bar when every figure is nothing', async () => {
    const zero = PLAIN
      .map((row) => {
        const empty: BarRowItem = {
          ...row,
          value: 0,
        };

        return empty;
      });

    await draw({ rows: zero });
    await land();

    const end = shares();

    expect(end).toEqual([0, 0]);
  });

  it('gives a second figure a column of its own, even for a row without one', async () => {
    await draw();

    const [bare] = styles('.burni-bars', 'grid-template-columns');
    const flags = [one('.burni-bars').dataset.trailing];
    const qualifiers = [all('.burni-bar__qualifier').length];

    await draw({ rows: ROWS });

    const [full] = styles('.burni-bars', 'grid-template-columns');
    const cells = all('.burni-bar__trailing')
      .map((cell) => {
        return cell.textContent;
      });
    const lefts = new Set(all('.burni-bar__track')
      .map((track) => {
        return track.getBoundingClientRect().left;
      }));

    flags.push(one('.burni-bars').dataset.trailing);
    qualifiers.push(all('.burni-bar__qualifier').length);

    expect(bare?.split(' ')).toHaveLength(3);
    expect(full?.split(' ')).toHaveLength(4);
    expect(cells).toEqual(['3 ms', '']);
    expect(lefts.size).toBe(1);
    expect(flags).toEqual([undefined, '']);
    expect(qualifiers).toEqual([0, 1]);
  });

  it('shows a cut label whole to the pointer, and nothing for one that fits', async () => {
    await drawCut();
    // The tooltip repeats the label, and a locator made before it is there would match both.
    await expect.poll(stops).toEqual(['0', null]);
    await userEvent.hover(one(LABEL));

    await expect.poll(shown).toEqual([LONG]);

    const { scrollWidth, clientWidth } = one(TOOLTIP);

    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);

    await userEvent.hover(page.getByText('write').first());

    await expect.poll(shown).toEqual([]);

    // Past the 400ms a tooltip waits to open.
    await new Promise((resolve) => {
      setTimeout(resolve, 600);
    });

    const late = shown();

    expect(late).toEqual([]);
  });

  it('gives a tab stop to a cut label alone, and shows it whole on focus', async () => {
    await drawCut();

    await expect.poll(stops).toEqual(['0', null]);

    await userEvent.tab();

    const { activeElement } = document;

    expect(activeElement).toBe(one(LABEL));

    await expect.poll(shown).toEqual([LONG]);

    await expect.poll(() => {
      return styles(LABEL, 'outline-style')[0];
    }).toBe('solid');

    const described = one(LABEL).getAttribute('aria-describedby');

    expect(described).toBe(one(TOOLTIP).id);
  });

  it('takes the tab stop back once there is room, and gives it again without', async () => {
    await drawCut();
    await expect.poll(stops).toEqual(['0', null]);

    stage.host().style.width = '1400px';
    await expect.poll(stops).toEqual([null, null]);

    stage.host().style.width = '300px';
    await expect.poll(stops).toEqual(['0', null]);
  });
});
