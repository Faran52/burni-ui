import {
  Button,
  CodeBlock,
  CodeLine,
  Loader,
  OutputBlock,
  ProgressCircular,
  Skeleton,
  Spinner,
  Status,
} from '@burni-ui/react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { cdp } from 'vitest/browser';

import { holdHalfway } from './utils/holdUtils.ts';
import {
  all,
  createStage,
  one,
  styles,
} from './utils/lookUtils.ts';

import type { CSSProperties } from 'react';

const stage = createStage();

const WORD = 'Donaudampfschifffahrtsgesellschaftskapitän'.repeat(2);
const NARROW: CSSProperties = { width: '160px' };
const ROW: CSSProperties = {
  display: 'flex',
  gap: '8px',
  width: '160px',
};
const SHORT_COLUMN: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '20px',
};
const SCROLLER: CSSProperties = {
  height: '100px',
  overflow: 'auto',
};
const GLYPH: CSSProperties = {
  width: '10px',
  height: '10px',
};
const FAR: CSSProperties = { height: '3000px' };
const CODE = '.burni-code-line__text';
const RING = '.burni-progress-circular';
const ARC = '.burni-progress-circular__range';

const box = (selector: string): DOMRect => {
  return one(selector).getBoundingClientRect();
};

const widths = (selector: string): number[] => {
  return all(selector)
    .map((element) => {
      return element.offsetWidth;
    });
};

const setMotion = async (value: 'reduce' | ''): Promise<void> => {
  const features = [
    {
      name: 'prefers-reduced-motion',
      value,
    },
  ];

  await cdp().send('Emulation.setEmulatedMedia', { features });
};

const leftOf = (node: Node, index: number): number => {
  const range = document.createRange();

  range.setStart(node, index);
  range.setEnd(node, index + 1);

  return range.getBoundingClientRect().left;
};

// Whether a text ends to the right of where it starts, as it is drawn.
const readsRightwards = (selector: string): boolean => {
  const walker = document.createTreeWalker(one(selector), NodeFilter.SHOW_TEXT);
  const nodes: Node[] = [];

  while (walker.nextNode() !== null) {
    nodes.push(walker.currentNode);
  }

  const [first] = nodes;
  const last = nodes.at(-1);

  if (first === undefined || last === undefined) {
    throw new Error(`Nothing is written in ${selector}.`);
  }

  return leftOf(last, (last.textContent ?? '').length - 1) > leftOf(first, 0);
};

const sweeps = (): CSSAnimation[] => {
  return all('.burni-skeleton')
    .flatMap((element) => {
      return element.getAnimations({ subtree: true });
    })
    .filter((animation) => {
      return animation instanceof CSSAnimation;
    });
};

const cycleOf = (selector: string): number => {
  const [duration = ''] = styles(selector, 'animation-duration');

  return Number.parseFloat(duration);
};

afterEach(async () => {
  vi.restoreAllMocks();
  await setMotion('');
});

describe('ProgressCircular', () => {
  it('is as large as it is told, and no wider', async () => {
    await stage.draw(
      <ProgressCircular
        label="Upload"
        value={25}
        size={72}
      />,
    );

    const { width, height } = box(RING);

    expect([width, height]).toEqual([72, 72]);
  });

  it('prints its figure in the middle', async () => {
    await stage.draw(
      <ProgressCircular
        label="Upload"
        value={25}
        showValue
      />,
    );

    const ring = box('.burni-progress-circular__circle');
    const figure = box('.burni-progress-circular__value');
    const across = Math.abs(figure.left + figure.right - ring.left - ring.right) / 2;
    const down = Math.abs(figure.top + figure.bottom - ring.top - ring.bottom) / 2;

    expect(across).toBeLessThan(1);
    expect(down).toBeLessThan(1);
  });

  it('draws the share between its two ends, below zero too', async () => {
    await stage.draw(
      <ProgressCircular
        label="Upload"
        value={0}
        min={-10}
        max={10}
      />,
    );

    const half = styles(ARC, 'opacity');

    await stage.draw(<ProgressCircular label="Upload" value={0} />);

    const none = styles(ARC, 'opacity');

    expect(half).toEqual(['1']);
    expect(none).toEqual(['0']);
  });

  it('turns colour once it is done, and not before', async () => {
    await stage.draw(<ProgressCircular label="Upload" value={99} />);

    const [going] = styles(ARC, 'stroke');

    await stage.draw(<ProgressCircular label="Upload" value={100} />);

    const [done] = styles(ARC, 'stroke');

    expect(done).not.toBe(going);
  });

  it('turns while it cannot say how far it is, but not for reduced motion', async () => {
    const circle = '.burni-progress-circular__circle';

    await stage.draw(<ProgressCircular label="Upload" value={25} />);

    const [still] = styles(circle, 'animation-name');

    await stage.draw(<ProgressCircular label="Upload" value={null} />);

    const [turning] = styles(circle, 'animation-name');

    await setMotion('reduce');

    const [reduced] = styles(circle, 'animation-name');

    expect(still).toBe('none');
    expect(turning).not.toBe('none');
    expect(reduced).toBe('none');
  });

  it('keeps its hidden label inside whatever scrolls it', async () => {
    const { scrollHeight: before } = document.documentElement;

    await stage.draw(
      <div style={SCROLLER}>
        <div style={FAR} />
        <ProgressCircular value={25} label="Uploading" />
      </div>,
    );

    const { scrollHeight: after } = document.documentElement;

    expect(after).toBe(before);
  });
});

describe('Skeleton', () => {
  it('is as wide as it is told, up to the width there is', async () => {
    await stage.draw(
      <div style={NARROW}>
        <Skeleton width="60px" />
        <Skeleton width="300px" />
      </div>,
    );

    const drawn = widths('.burni-skeleton');

    expect(drawn).toEqual([60, 160]);
  });

  it('shares a row with an avatar, which stays round', async () => {
    await stage.draw(
      <div style={ROW}>
        <Skeleton
          width="28px"
          height="28px"
          round
        />
        <Skeleton />
      </div>,
    );

    const drawn = widths('.burni-skeleton');
    const [avatar, bar] = styles('.burni-skeleton', 'border-top-left-radius');

    expect(drawn).toEqual([28, 124]);
    expect(avatar).not.toBe(bar);
  });

  it('keeps its height in a column too short for it', async () => {
    await stage.draw(
      <div style={SHORT_COLUMN}>
        <Skeleton height="16px" />
        <Skeleton height="16px" />
      </div>,
    );

    const heights = all('.burni-skeleton')
      .map((element) => {
        return element.offsetHeight;
      });

    expect(heights).toEqual([16, 16]);
  });

  it('sweeps, but is a plain bar for reduced motion', async () => {
    await stage.draw(<Skeleton />);

    const { length: sweeping } = sweeps();

    await setMotion('reduce');

    const { length: reduced } = sweeps();
    const { translate } = getComputedStyle(one('.burni-skeleton'), '::after');

    expect(sweeping).toBe(1);
    expect(reduced).toBe(0);
    expect(translate).toBe('-100%');
  });

  it('sweeps on one clock with a bar drawn later', async () => {
    await stage.draw(<div><Skeleton key="first" /></div>);

    await stage.draw(
      <div>
        <Skeleton key="first" />
        <Skeleton key="second" />
      </div>,
    );

    await expect.poll(() => {
      return sweeps()
        .map(({ startTime }) => {
          return startTime;
        });
    }).toEqual([0, 0]);
  });
});

describe('Spinner', () => {
  it('has four sizes', async () => {
    await stage.draw(
      <>
        <Spinner size="sm" />
        <Spinner size="md" />
        <Spinner size="lg" />
        <Spinner size="xl" />
      </>,
    );

    const drawn = widths('.burni-spinner');

    expect(drawn).toEqual([
      13,
      16,
      26,
      64,
    ]);
  });

  it('draws its ring inside its own box, line and all', async () => {
    await stage.draw(<Spinner size="xl" />);

    // Laid out rather than painted, which turns.
    const [
      width,
      height,
      stroke,
    ] = [
      'width',
      'height',
      'stroke-width',
    ]
      .map((name) => {
        const [value = ''] = styles('.burni-spinner__ring', name);

        return Number.parseFloat(value);
      });

    expect([
      width,
      height,
      stroke,
    ]).toEqual([
      62,
      62,
      2,
    ]);
  });

  it('draws in the accent, and in the ink of a button it stands in', async () => {
    await stage.draw(
      <>
        <Spinner size="sm" />
        <Button variant="primary" busy>Save</Button>
      </>,
    );

    const [alone, within] = styles('.burni-spinner__ring', 'stroke');
    const [ink] = styles('.burni-button', 'color');

    expect(within).toBe(ink);
    expect(alone).not.toBe(within);
  });

  it('stays in its line of text, with a glyph in it too', async () => {
    await stage.draw(
      <p>
        <b>Before</b>
        <Spinner size="xl"><i style={GLYPH} /></Spinner>
      </p>,
    );

    const { right } = box('b');
    const ring = box('.burni-spinner');
    const glyph = box('.burni-spinner i');
    const offset = Math.abs(glyph.left + glyph.right - ring.left - ring.right) / 2;

    expect(ring.left).toBeGreaterThanOrEqual(right);
    expect(offset).toBeLessThan(1);
  });
});

describe('Status', () => {
  it('colours what went well, what may not and what did not', async () => {
    await stage.draw(
      <>
        <Status>Waiting</Status>
        <Status tone="success">Passed</Status>
        <Status tone="warn">Slow</Status>
        <Status tone="error">Failed</Status>
      </>,
    );

    const colours = styles('.burni-status', 'color');
    const [neutral] = colours;
    const [around] = styles('body', 'color');
    const distinct = new Set(colours);

    expect(neutral).toBe(around);
    expect(distinct.size).toBe(4);
  });
});

describe('Loader', () => {
  it('centres a label of several lines under its mark, and keeps a long word inside', async () => {
    await stage.draw(<div style={NARROW}><Loader label={`Reading ${WORD}`} /></div>);

    const stageText = one('.burni-loader__stage');
    const range = document.createRange();

    range.selectNodeContents(stageText);

    const [firstLine] = range.getClientRects();
    const mark = box('.burni-loader__mark');
    const middle = (firstLine?.left ?? 0) + (firstLine?.width ?? 0) / 2;
    const offset = Math.abs(middle - mark.left - mark.width / 2);

    expect(stageText.scrollWidth).toBeLessThanOrEqual(160);
    expect(offset).toBeLessThan(1);
  });

  it('draws its mark in its own colour, and its glyph breathes, but not for reduced motion', async () => {
    await stage.draw(<Loader label="Reading" icon={<i>x</i>} />);

    const [mark] = styles('.burni-loader__mark', 'color');
    const [around] = styles('.burni-loader', 'color');
    const [breathing] = styles('.burni-loader__glyph', 'animation-name');

    await setMotion('reduce');

    const [reduced] = styles('.burni-loader__glyph', 'animation-name');

    expect(mark).not.toBe(around);
    expect(breathing).not.toBe('none');
    expect(reduced).toBe('none');
  });
});

describe('a Loader at work', () => {
  it('breathes once for every two turns of its ring', async () => {
    await stage.draw(<Loader label="Reading" icon={<i>x</i>} />);

    const breath = cycleOf('.burni-loader__glyph');
    const turn = cycleOf('.burni-loader .burni-spinner__ring');

    expect(breath).toBe(turn * 2);
  });

  it('fades the next stage in, and not the first', async () => {
    const held = holdHalfway();

    await stage.draw(<Loader label="Reading" />);

    const atFirst = held.length;

    await stage.draw(<Loader label="Writing" />);

    const [between] = styles('.burni-loader__stage', 'opacity');
    const share = Number(between);

    expect(atFirst).toBe(0);
    expect(share).toBeLessThan(1);
  });
});

describe('code on a page that reads from right to left', () => {
  it('keeps the punctuation of a command, a program and an output where it was written', async () => {
    await stage.draw(
      <div dir="rtl">
        <CodeLine text="/rm -rf ./dist/" language="sh" />
        <CodeBlock code="[1, 2];" />
      </div>,
    );

    const command = readsRightwards(CODE);
    const program = readsRightwards('.burni-code-block__text');

    await stage.draw(<div dir="rtl"><OutputBlock label="output" text="Done in 1.3s." /></div>);

    const output = readsRightwards(CODE);

    expect([
      command,
      program,
      output,
    ]).toEqual([
      true,
      true,
      true,
    ]);
  });

  it('lets an output in Arabic read its own way', async () => {
    await stage.draw(<CodeLine text="تم البناء." />);

    const rightwards = readsRightwards(CODE);

    expect(rightwards).toBe(false);
  });
});

describe('OutputBlock', () => {
  it('scrolls within its limit', async () => {
    await stage.draw(
      <OutputBlock
        label="output"
        text={'line\n'.repeat(40)}
        maxHeight="80px"
      />,
    );

    const { height } = box(CODE);
    const { scrollHeight } = one(CODE);

    expect(height).toBe(80);
    expect(scrollHeight).toBeGreaterThan(80);
  });
});
