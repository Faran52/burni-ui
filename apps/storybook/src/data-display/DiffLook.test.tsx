import { Diff } from '@burni-ui/react';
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

const TOTAL = {
  file: 'src/total.ts',
  oldStart: 99,
  newStart: 9,
  lines: [
    ' const a = 1;',
    '-return a;',
    '+return 2;',
  ],
};
const LATER = {
  ...TOTAL,
  oldStart: 200,
  newStart: 200,
};
const README = {
  ...TOTAL,
  file: 'README.md',
};
const UNNAMED = {
  ...TOTAL,
  file: undefined,
};
const WIDE = {
  ...TOTAL,
  lines: [`+${'wide '.repeat(200)}`],
};
const ONE = [TOTAL];
const TWICE = [TOTAL, LATER];
const FILES = [TOTAL, README];
const NAMELESS = [UNNAMED];
const LONG = [WIDE];

const LINE = '.burni-diff__line';

const textOf = (selector: string): string[] => {
  return all(selector)
    .map((element) => {
      return element.textContent;
    });
};

const leftOf = (selector: string): Set<number> => {
  const lefts = all(selector)
    .map((element) => {
      return element.getBoundingClientRect().left;
    });

  return new Set(lefts);
};

describe('Diff', () => {
  it('tells an added line from a removed one in words, tint and sign', async () => {
    await stage.draw(<Diff hunks={ONE} />);

    const tags = all(LINE)
      .map(({ tagName }) => {
        return tagName;
      });
    const tints = new Set(styles(LINE, 'background-color'));
    const signs = textOf('.burni-diff__sign');
    const colours = new Set(styles('.burni-diff__sign', 'color'));
    const drawn = new Set(styles(LINE, 'text-decoration-line'));

    expect(tags).toEqual([
      'SPAN',
      'DEL',
      'INS',
    ]);

    expect(tints.size).toBe(3);

    expect(signs).toEqual([
      '',
      '−',
      '+',
    ]);

    expect(colours.size).toBe(3);
    expect(drawn).toEqual(new Set(['none']));
  });

  it('numbers both sides, silently, and lines its text up under itself', async () => {
    await stage.draw(<Diff hunks={ONE} />);

    const numbers = textOf('.burni-diff__number');
    const spoken = all('.burni-diff__number, .burni-diff__sign')
      .every((element) => {
        return element.ariaHidden === 'true';
      });
    const lefts = leftOf('.burni-diff__text');

    expect(numbers).toEqual([
      '99',
      '9',
      '100',
      '',
      '',
      '10',
    ]);

    expect(spoken).toBe(true);
    expect(lefts.size).toBe(1);
  });

  it('draws the hunks of a file in one well, set apart by where they are', async () => {
    await stage.draw(<Diff hunks={TWICE} />);

    const wells = all('.burni-diff__file');
    const ranges = textOf('.burni-diff__range');
    const gaps = styles('.burni-diff__range', 'margin-top');
    const counts = textOf('.burni-diff__added, .burni-diff__removed');

    expect(wells).toHaveLength(1);
    expect(ranges).toEqual(['@@ -99,2 +9,2 @@', '@@ -200,2 +200,2 @@']);
    expect(gaps).toEqual(['0px', '6px']);
    expect(counts).toEqual(['+2', '−2']);
  });

  it('gives each file a well and a name, and one with no name no strip', async () => {
    await stage.draw(<Diff hunks={FILES} />);

    const names = textOf('.burni-diff__name');
    const [first, second] = all('.burni-diff__file')
      .map((well) => {
        return well.getBoundingClientRect();
      });

    await stage.draw(<Diff hunks={NAMELESS} />);

    const strips = all('.burni-diff__head');
    const lines = all(LINE);

    expect(names).toEqual(['src/total.ts', 'README.md']);
    expect((second?.top ?? 0) - (first?.bottom ?? 0)).toBe(16);
    expect(strips).toHaveLength(0);
    expect(lines).toHaveLength(3);
  });

  it('scrolls a long line inside the well, by keyboard too, and tints it to its end', async () => {
    await stage.draw(<Diff hunks={ONE} />);

    const { tabIndex: still } = one('.burni-diff__body');

    await stage.draw(<Diff key="long" hunks={LONG} />);

    const body = one('.burni-diff__body');
    const { width } = one(LINE).getBoundingClientRect();

    expect(still).toBe(-1);
    expect(one('.burni-diff').offsetWidth).toBe(600);
    expect(width).toBeGreaterThanOrEqual(body.scrollWidth);

    await expect.poll(() => {
      return one('.burni-diff__body').tabIndex;
    }).toBe(0);
  });

  it('runs left to right on a page that does not', async () => {
    await stage.draw(<div dir="rtl"><Diff hunks={ONE} /></div>);

    const [direction] = styles(LINE, 'direction');

    expect(direction).toBe('ltr');
  });

  it('colours in the language it is told', async () => {
    await stage.draw(<Diff hunks={ONE} />);

    const coloured = all('.burni-code-token');

    await stage.draw(<Diff hunks={ONE} language="text" />);

    const plain = all('.burni-code-token');

    expect(coloured.length).toBeGreaterThan(0);
    expect(plain).toHaveLength(0);
  });
});
