import {
  BarRow,
  type BarRowItem,
  type BarRowProps,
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

const running = (): Animation[] => {
  return all(FILL)
    .flatMap((bar) => {
      return bar.getAnimations();
    });
};

const shares = (): number[] => {
  const { width } = one('.burni-bar__track').getBoundingClientRect();

  return all(FILL)
    .map((bar) => {
      const { width: filled } = bar.getBoundingClientRect();

      return Math.round((filled / width) * 100);
    });
};

const land = (): void => {
  for (const animation of running()) {
    animation.finish();
  }
};

describe('BarRow', () => {
  it('grows each bar from nothing to its share of the largest', async () => {
    await draw();

    for (const animation of running()) {
      animation.pause();
      animation.currentTime = 0;
    }

    const start = shares();

    land();

    const end = shares();

    expect(start).toEqual([0, 0]);
    expect(end).toEqual([100, 50]);
  });

  it('grows again when a figure or the ceiling changes, and not for a new list of the same ones', async () => {
    await draw();
    land();

    await draw({ rows: [...PLAIN] });

    const same = running().length;

    await draw({ max: 20 });

    const raised = running().length;

    land();

    const end = shares();

    await draw({
      max: 20,
      rows: ROWS.slice(1),
    });

    const changed = running().length;

    expect(same).toBe(0);
    expect(raised).toBe(2);
    expect(end).toEqual([50, 25]);
    expect(changed).toBe(1);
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
    land();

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
});
