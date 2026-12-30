import {
  Material,
  ScrollArea,
  TableOfContents,
  type TableOfContentsItem,
} from '@burni-ui/react';
import { type FC, useRef } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import {
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

interface BoxedProps {
  readonly named: boolean;
}

const TALL = { height: 500 };
const FLUSH = { margin: 0 };
const TAIL = { height: 300 };

const CORNER = {
  position: 'fixed',
  insetBlockStart: 0,
  insetInlineEnd: 0,
  width: 180,
} as const;

const ROOT = '.burni-table-of-contents';
const LINK = `${ROOT}__link`;
const MARK = `${ROOT}__mark`;
const RAIL = `${ROOT}__rail`;
const BOX = '.burni-scroll-area__viewport';

// It is hidden, and measures nothing, until it has a place.
const markPlaced = async (): Promise<void> => {
  await expect.poll(() => {
    return one(MARK).checkVisibility();
  }).toBe(true);
};

const ITEMS: readonly TableOfContentsItem[] = [
  {
    value: 'install',
    label: 'Install',
    depth: 2,
  },
  {
    value: 'tokens',
    label: 'Tokens',
    depth: 3,
  },
  {
    value: 'themes',
    label: 'Themes',
    depth: 2,
  },
  {
    value: 'help',
    label: 'Help',
    depth: 2,
  },
];

const sections = ITEMS
  .map((item) => {
    return (
      <section key={item.value} style={TALL}>
        <h2 id={item.value} style={FLUSH}>{item.label}</h2>
      </section>
    );
  });

const onPage = (
  <>
    <div style={CORNER}>
      <TableOfContents items={ITEMS} />
    </div>
    {sections}
  </>
);

const Boxed: FC<BoxedProps> = ({ named }) => {
  const boxRef = useRef<HTMLDivElement>(null);

  const scrollEl = () => {
    return boxRef.current;
  };

  return (
    <>
      <TableOfContents items={ITEMS} scrollEl={named ? scrollEl : undefined} />
      <ScrollArea
        label="Article"
        maxHeight="300px"
        viewportRef={boxRef}
      >
        {sections}
        <div style={TAIL} />
      </ScrollArea>
    </>
  );
};

const current = (): string[] => {
  const marked = document.querySelectorAll('[aria-current="location"]');

  return Array.from(marked)
    .map((element) => {
      return element.textContent;
    });
};

const link = (name: string) => {
  return page.getByRole('link', { name });
};

const topOf = (selector: string): number => {
  return Math.round(one(selector).getBoundingClientRect().top);
};

// How far the mark is from the link it belongs beside.
const markIsBeside = async (name: string): Promise<void> => {
  const aligned = [4, -8];

  await expect.poll(() => {
    const beside = link(name)
      .element()
      .getBoundingClientRect();
    const mark = one(MARK).getBoundingClientRect();

    const above = Math.round(mark.top - beside.top);
    const taller = Math.round(mark.height - beside.height);

    const offsets = [above, taller];

    return offsets;
  }).toEqual(aligned);
};

describe('the look of a TableOfContents', () => {
  const stage = createStage();
  const moved = vi.fn();

  beforeEach(() => {
    window.addEventListener('hashchange', moved);
  });

  afterEach(() => {
    window.removeEventListener('hashchange', moved);
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    window.scrollTo(0, 0);
    vi.restoreAllMocks();
    moved.mockClear();
  });

  it('marks the heading in view as the page scrolls, one at a time', async () => {
    await stage.draw(onPage);
    await expect.poll(current).toEqual(['Install']);
    await markIsBeside('Install');

    // Well into the section, with the next heading already in view below it.
    window.scrollTo(0, 700);
    await expect.poll(current).toEqual(['Tokens']);
    await markIsBeside('Tokens');

    window.scrollTo(0, 0);
    await expect.poll(current).toEqual(['Install']);
  });

  it.each([true, false])('marks the heading in view of a box that scrolls, named to it: %s', async (named) => {
    await stage.draw(<Boxed named={named} />);
    await expect.poll(current).toEqual(['Install']);

    one(BOX).scrollTop = 1010;
    await expect.poll(current).toEqual(['Themes']);
    await markIsBeside('Themes');
  });

  it('glides the page to the heading pressed, and leaves focus and the mark there', async () => {
    const seen = new Set<number>();

    const note = () => {
      seen.add(Math.round(window.scrollY));
    };

    await stage.draw(onPage);
    window.addEventListener('scroll', note);
    await userEvent.click(link('Themes'));

    await expect.poll(() => {
      return topOf('#themes');
    }).toBe(0);

    window.removeEventListener('scroll', note);

    const target = one('#themes');
    const marked = current();

    expect(seen.size).toBeGreaterThan(2);
    expect(document.activeElement).toBe(target);
    expect(window.location.hash).toBe('#themes');
    expect(moved).toHaveBeenCalledOnce();
    expect(marked).toEqual(['Themes']);
  });

  it('jumps there when the reader asks for less motion', async () => {
    const query = window.matchMedia('all');

    vi.spyOn(window, 'matchMedia').mockReturnValue(query);

    await stage.draw(onPage);

    let landed = Number.NaN;

    // On the window, which hears of a press after React has.
    window.addEventListener('click', () => {
      landed = topOf('#themes');
    }, { once: true });

    await userEvent.click(link('Themes'));

    expect(landed).toBe(0);
  });

  it('marks the last heading at the end of the page, though it never reaches the top', async () => {
    await stage.draw(onPage);
    window.scrollTo(0, document.documentElement.scrollHeight);
    await expect.poll(current).toEqual(['Help']);

    const top = topOf('#help');

    expect(top).toBeGreaterThan(window.innerHeight / 4);
  });

  it('scrolls the box alone to the heading pressed', async () => {
    await stage.draw(<Boxed named />);
    await userEvent.click(link('Tokens'));

    await expect.poll(() => {
      return topOf('#tokens') - topOf(BOX);
    }).toBe(0);

    const target = one('#tokens');
    const marked = current();

    expect(window.scrollY).toBe(0);
    expect(document.activeElement).toBe(target);
    expect(marked).toEqual(['Tokens']);
  });

  it('sets a deeper heading further in, and the current one in a stronger ink', async () => {
    await stage.draw(onPage);
    await expect.poll(current).toEqual(['Install']);

    const insets = styles(LINK, 'padding-left');

    expect(insets).toEqual([
      '12px',
      '24px',
      '12px',
      '12px',
    ]);

    await expect.poll(() => {
      const [install, tokens] = styles(LINK, 'color');

      return install === tokens;
    }).toBe(false);
  });

  it('draws the rail and its mark on the side the text starts', async () => {
    await stage.draw(
      <Material dir="rtl">
        <Boxed named />
      </Material>,
    );

    await expect.poll(current).toEqual(['Install']);

    await markPlaced();

    const rail = one(RAIL).getBoundingClientRect();
    const mark = one(MARK).getBoundingClientRect();

    const gap = Math.round(rail.right - mark.right);

    expect(gap).toBe(0);
    expect(mark.width).toBe(2);
  });

  it('shows a focus ring for the keyboard', async () => {
    await stage.draw(<Boxed named />);

    const before = styles(LINK, 'outline-style')[0];

    await userEvent.tab();

    const first = link('Install').element();
    const after = styles(LINK, 'outline-style')[0];

    expect(document.activeElement).toBe(first);
    expect(before).toBe('none');
    expect(after).toBe('solid');
  });
});
