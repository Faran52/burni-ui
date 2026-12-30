import {
  AspectRatio,
  Card,
  DividerLabel,
  EmptyState,
  Eyebrow,
  LinkOverlay,
  Material,
  MetricCard,
  Panel,
  SkipNav,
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
  still,
  styles,
} from '../utils/lookUtils.ts';
import { setOut } from '../utils/transitionUtils.ts';

import type { CSSProperties, ReactNode } from 'react';

const stage = createStage();

const WORD = 'Donaudampfschifffahrtsgesellschaftskapitän'.repeat(2);
const NARROW: CSSProperties = { width: '160px' };

const picture = (size: number): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${String(size)}" height="${String(size)}"/>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const box = (selector: string): DOMRect => {
  return one(selector).getBoundingClientRect();
};

const LONG: readonly (readonly [string, string, ReactNode])[] = [
  [
    'DividerLabel',
    '.burni-divider-label',
    <DividerLabel key="divider" label={WORD} />,
  ],
  [
    'EmptyState',
    '.burni-empty-state',
    <EmptyState
      key="empty"
      title={WORD}
      hint={WORD}
    />,
  ],
  [
    'Eyebrow',
    '.burni-eyebrow',
    <Eyebrow key="eyebrow" as="p">{WORD}</Eyebrow>,
  ],
  [
    'MetricCard',
    '.burni-metric-card',
    <MetricCard
      key="metric"
      label={WORD}
      value="1,284,902,113,333.00"
      hint={WORD}
    />,
  ],
  [
    'Panel with a heading',
    '.burni-panel',
    <Panel
      key="h2"
      title={WORD}
      titleAs="h2"
    >
      Body
    </Panel>,
  ],
  [
    'Panel with an eyebrow',
    '.burni-panel',
    <Panel key="h4" title={WORD}>Body</Panel>,
  ],
  [
    'LinkOverlay',
    '.burni-card',
    <Card key="link"><LinkOverlay href="#there">{WORD}</LinkOverlay></Card>,
  ],
];

describe('a long word in a narrow place', () => {
  it.each(LONG)('stays inside a %s', async (_name, selector, node) => {
    await stage.draw(<div style={NARROW}>{node}</div>);

    const { scrollWidth } = one(selector);
    const parts = one(selector).querySelectorAll('p, span, h2, h4, a');
    const spilt = Array.from(parts)
      .filter((part) => {
        return part.getBoundingClientRect().right > box(selector).right + 1;
      });

    expect(scrollWidth).toBe(160);
    expect(spilt).toEqual([]);
  });
});

describe('AspectRatio', () => {
  it.each([40, 900])('keeps its shape and fills it with a picture %ipx wide', async (size) => {
    await stage.draw(
      <AspectRatio ratio={2}>
        <img
          className="picture"
          src={picture(size)}
          alt=""
        />
      </AspectRatio>,
    );

    await vi.waitFor(() => {
      expect(box('.picture').width).toBe(600);
    });

    expect(box('.burni-aspect').height).toBe(300);
    expect(box('.picture').height).toBe(300);
  });

  it('gives what it holds its own width, however long a word in it', async () => {
    await stage.draw(<AspectRatio><p className="words">{WORD.repeat(3)}</p></AspectRatio>);

    expect(box('.words').width).toBe(600);
  });
});

describe('DividerLabel', () => {
  it('keeps a rule either side of its label', async () => {
    await stage.draw(<div style={NARROW}><DividerLabel label={WORD} /></div>);

    const rules = all('.burni-divider-label__rule')
      .map((rule) => {
        return rule.offsetWidth > 0 && rule.offsetHeight === 1;
      });

    const inks = new Set(styles('.burni-divider-label__rule', 'background-color'));

    expect(rules).toEqual([true, true]);
    expect(inks).not.toContain('rgba(0, 0, 0, 0)');
  });
});

describe('EmptyState', () => {
  it('colours the tile by its tone, and never the words', async () => {
    const tiles = new Set<string>();
    const inks = new Set<string>();
    const words = new Set<string>();

    const tones = [
      'neutral',
      'warn',
      'error',
    ] as const;

    for (const tone of tones) {
      await stage.draw(
        <EmptyState
          title="Empty"
          tone={tone}
          icon="x"
        />,
      );

      const [tile = ''] = styles('.burni-empty-state__mark', 'background-color');
      const [ink = ''] = styles('.burni-empty-state__mark', 'color');
      const [word = ''] = styles('.burni-empty-state__title', 'color');

      tiles.add(tile);
      inks.add(ink);
      words.add(word);
    }

    expect(tiles.size).toBe(3);
    expect(inks.size).toBe(3);
    expect(words.size).toBe(1);
  });

  it('puts its title over its hint, close to it and in a stronger ink', async () => {
    await stage.draw(
      <EmptyState
        title="Empty"
        hint="Nothing yet"
        icon="x"
      />,
    );

    const mark = one('.burni-empty-state__mark').getBoundingClientRect();
    const title = one('.burni-empty-state__title').getBoundingClientRect();
    const hint = one('.burni-empty-state__hint').getBoundingClientRect();
    const [strong] = styles('.burni-empty-state__title', 'color');
    const [quiet] = styles('.burni-empty-state__hint', 'color');

    expect(hint.top - title.bottom).toBe(4);
    expect(title.top - mark.bottom).toBe(16);
    expect(strong).not.toBe(quiet);
  });

  it('is glass, and opaque on a flat surface', async () => {
    await stage.draw(<EmptyState title="Empty" icon="x" />);

    const [glass] = styles('.burni-empty-state__mark', 'backdrop-filter');

    await stage.draw(<Material tier="flat"><EmptyState title="Empty" icon="x" /></Material>);

    const [flat] = styles('.burni-empty-state__mark', 'backdrop-filter');

    expect(glass).not.toBe('none');
    expect(flat).toBe('none');
  });
});

describe('Eyebrow', () => {
  it('has an ink for each tone and two sizes, and no margin of the browser\'s', async () => {
    await stage.draw(
      <>
        <Eyebrow as="h3">a</Eyebrow>
        <Eyebrow as="p" tone="info">b</Eyebrow>
        <Eyebrow tone="success">c</Eyebrow>
        <Eyebrow tone="warn">d</Eyebrow>
        <Eyebrow tone="error" size="figure">e</Eyebrow>
      </>,
    );

    const inks = new Set(styles('.burni-eyebrow', 'color'));
    const sizes = new Set(styles('.burni-eyebrow', 'font-size'));
    const margins = new Set(styles('.burni-eyebrow', 'margin'));

    expect(inks.size).toBe(5);
    expect(sizes.size).toBe(2);
    expect([...margins]).toEqual(['0px']);
  });
});

describe('MetricCard', () => {
  it('never squeezes its mark, however long the label', async () => {
    await stage.draw(
      <div style={NARROW}>
        <MetricCard
          label={WORD}
          value="1"
          icon={(
            <svg
              className="glyph"
              width="14"
              height="14"
            />
          )}
        />
      </div>,
    );

    expect(box('.glyph').width).toBe(14);
  });

  it('keeps a minus sign before its figure from right to left, at the start of the card', async () => {
    await stage.draw(<Material dir="rtl"><MetricCard label="Change" value="-5%" /></Material>);

    const range = document.createRange();
    const text = document.createTreeWalker(one('.burni-metric-card__value'), NodeFilter.SHOW_TEXT);
    const sign = text.nextNode() ?? document.body;

    range.setStart(sign, 0);
    range.setEnd(sign, 1);

    const minus = range.getBoundingClientRect();

    range.setEnd(sign, 3);

    const figure = range.getBoundingClientRect();

    expect(minus.left).toBeCloseTo(figure.left, 0);
    expect(figure.right).toBeCloseTo(box('.burni-metric-card__value').right, 0);
  });
});

describe('Panel', () => {
  it.each([
    'h2',
    'h3',
    'h4',
    'p',
    'span',
  ] as const)('puts its body under a title that is a %s, one gap down', async (titleAs) => {
    await stage.draw(<Panel title="Usage" titleAs={titleAs}><div className="body">Body</div></Panel>);

    const gap = box('.body').top - box('.burni-panel__title').bottom;
    const above = box('.burni-panel__title').top - box('.burni-panel').top;

    expect(gap).toBeCloseTo(12, 0);
    expect(above).toBeCloseTo(16, 0);
  });
});

describe('LinkOverlay', () => {
  it('is pressed from anywhere in its card, and rings the words when tabbed to', async () => {
    const onClick = vi.fn();

    await stage.draw(
      <Card>
        <LinkOverlay href="#there" onClick={onClick}>There</LinkOverlay>
        <p className="rest">The rest of the card</p>
      </Card>,
    );

    const [rested] = styles('.burni-link-overlay', 'outline-style');
    const corner = {
      x: 595,
      y: 5,
    };

    await userEvent.tab();

    const [ringed] = styles('.burni-link-overlay', 'outline-style');

    await userEvent.click(one('.burni-card'), { position: corner });

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(rested).toBe('none');
    expect(ringed).toBe('solid');
  });
});

describe('SkipNav', () => {
  it('slides in on glass from past the top of the window, then is whole on a phone', async () => {
    const { innerWidth, innerHeight } = window;

    await page.viewport(320, 600);

    await stage.draw(<SkipNav targetId="main">Skip the navigation and go straight to what this page holds</SkipNav>);

    const { bottom: away } = box('.burni-skip-nav');
    const [hidden] = styles('.burni-skip-nav', 'opacity');
    const names = setOut('.burni-skip-nav');

    await userEvent.tab();
    await still('.burni-skip-nav');

    const {
      left,
      right,
      top,
    } = box('.burni-skip-nav');
    const { scrollWidth, clientWidth } = one('.burni-skip-nav');
    const [shown] = styles('.burni-skip-nav', 'opacity');
    const [glass] = styles('.burni-skip-nav', 'backdrop-filter');
    const [ring] = styles('.burni-skip-nav', 'outline-style');

    await page.viewport(innerWidth, innerHeight);

    expect(away).toBeLessThan(0);
    expect(hidden).toBe('0');
    expect(names).toContain('translate');
    expect(glass).toContain('blur');
    expect([left, top]).toEqual([12, 12]);
    expect(right).toBeLessThanOrEqual(308);
    expect(scrollWidth).toBe(clientWidth);
    expect(shown).toBe('1');
    expect(ring).toBe('solid');
  });
});
