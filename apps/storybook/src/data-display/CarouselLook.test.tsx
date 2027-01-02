import {
  Carousel,
  type CarouselProps,
  Material,
} from '@burni-ui/react';
import {
  type FC,
  StrictMode,
  useLayoutEffect,
  useState,
} from 'react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { cdp, userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  nextFrame,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

interface WatchedProps extends Partial<CarouselProps> {
  readonly onPlaced: () => void;
}

const stage = createStage();

const VIEWPORT = '.burni-carousel__viewport';
const SLIDE = '.burni-carousel__slide';
const HALVES = [
  {
    value: 'a',
    content: 'A',
  },
  {
    value: 'b',
    content: 'B',
  },
];
const DOT = '.burni-carousel__dot';
const PREVIOUS = '[aria-label="Previous page"]';
const NEXT = '[aria-label="Next page"]';
const PAUSE = '[aria-label="Pause rotation"]';
const START = '[aria-label="Start rotation"]';
const FIELD = 'input[aria-label="Note 1"]';
const QUICK = 250;
const FULL = { height: '100%' };
const FRAMES = 20;
const WIDTHS = [
  '640px',
  '300px',
  '900px',
];
// Longer than the scroll has to stand still to count as ended.
const REST = 400;

const names = [
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
];

const plain = names
  .map((name) => {
    const slide = {
      value: name,
      content: <p>{name}</p>,
    };

    return slide;
  });

const linked = names
  .map((name) => {
    const slide = {
      value: name,
      content: <a href={`#${name}`}>{name}</a>,
    };

    return slide;
  });

const noted = names
  .map((name, index) => {
    const slide = {
      value: name,
      content: <input aria-label={`Note ${String(index + 1)}`} defaultValue="abc" />,
    };

    return slide;
  });

const Drawn: FC<Partial<CarouselProps>> = (props) => {
  return (
    <StrictMode>
      <Carousel
        label="Releases"
        items={plain}
        {...props}
      />
    </StrictMode>
  );
};

// Looks at it before the browser has painted any of it.
const Watched: FC<WatchedProps> = ({ onPlaced, ...props }) => {
  useLayoutEffect(onPlaced, [onPlaced]);

  return <Drawn {...props} />;
};

const Owned: FC<Partial<CarouselProps>> = ({ onPageChange, ...props }) => {
  const [page, setPage] = useState(2);

  return (
    <Drawn
      {...props}
      page={page}
      onPageChange={(next) => {
        setPage(next);
        onPageChange?.(next);
      }}
    />
  );
};

// What the eye sees, whatever the markup says.
const seen = (): (string | null)[] => {
  const box = one(VIEWPORT).getBoundingClientRect();

  return all(SLIDE)
    .filter((slide) => {
      const { left, right } = slide.getBoundingClientRect();

      return left >= box.left - 1 && right <= box.right + 1;
    })
    .map((slide) => {
      return slide.textContent;
    });
};

const reachable = (): (string | null)[] => {
  return all(`${SLIDE}:not([inert])`)
    .map((slide) => {
      return slide.textContent;
    });
};

const shows = async (...expected: string[]): Promise<void> => {
  await expect.poll(seen).toEqual(expected);
  await expect.poll(reachable).toEqual(expected);
};

// Over several pages the scroll alone takes most of the second that a poll waits.
const scrolled = async (jump: () => void | Promise<void>): Promise<void> => {
  const { promise, resolve } = Promise.withResolvers<Event>();

  one(VIEWPORT).addEventListener('scrollend', resolve, { once: true });
  await jump();
  await promise;
};

const currentPage = (): number => {
  return all(DOT)
    .findIndex((dot) => {
      return dot.getAttribute('aria-current') === 'true';
    });
};

const focusedName = (): string | null | undefined => {
  return document.activeElement?.getAttribute('aria-label');
};

const waitFor = async (time: number): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, time);
  });
};

// Every page it stood on in a time long enough for several.
const pagesOver = async (time: number): Promise<number> => {
  const pages = new Set<number>();
  const end = performance.now() + time;

  while (performance.now() < end) {
    pages.add(currentPage());
    await waitFor(20);
  }

  return pages.size;
};

const START_X = 380;
const START_Y = 8;
const STEP = 20;

// A finger of the browser itself, down until it is lifted: Chromium on Linux sends no move for a synthesized swipe.
const finger = async (
  type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
  across?: number,
  down = 0,
): Promise<void> => {
  const { left, top } = one(VIEWPORT).getBoundingClientRect();
  const touchPoints = across === undefined
    ? []
    : [{
        x: left + START_X + across,
        y: top + START_Y + down,
      }];

  await cdp().send('Input.dispatchTouchEvent', {
    type,
    touchPoints,
  });
};

const moveFinger = async (across: number, down = 0): Promise<void> => {
  const steps = Math.hypot(across, down) / STEP;

  for (let step = 1; step <= steps; step += 1) {
    await finger('touchMove', across * step / steps, down * step / steps);
    await nextFrame();
  }
};

const gestures = {
  touch: async (across: number, down: number): Promise<void> => {
    await finger('touchStart', 0);
    await moveFinger(across, down);
    await finger('touchEnd');
  },
  // The pointer leaves as the page starts to move.
  mouse: async (across: number, down: number): Promise<void> => {
    const { left, top } = one(VIEWPORT).getBoundingClientRect();

    await cdp().send('Input.synthesizeScrollGesture', {
      x: left + START_X,
      y: top + START_Y,
      xDistance: across,
      yDistance: down,
      speed: 1500,
      preventFling: true,
      gestureSourceType: 'mouse',
    });
  },
};

const elsewhere = async (): Promise<void> => {
  await userEvent.unhover(one(VIEWPORT));
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Carousel', () => {
  it('goes a page at a time, and keeps the focus at the end', async () => {
    await stage.draw(<Drawn slidesPerPage={2} />);
    await shows('One', 'Two');

    const [spent] = styles(PREVIOUS, 'opacity');
    const [ready] = styles(NEXT, 'opacity');

    await userEvent.click(one(NEXT));
    await shows('Three', 'Four');
    await userEvent.keyboard('{Enter}');
    await shows('Four', 'Five');

    const focused = focusedName();
    const [end] = styles(NEXT, 'opacity');

    expect(focused).toBe('Next page');
    expect(spent).toBe('0.35');
    expect(ready).toBe('1');
    expect(end).toBe('0.35');

    await userEvent.click(one(PREVIOUS));
    await shows('Three', 'Four');
  });

  it('goes to the page of a dot, and marks it', async () => {
    await stage.draw(<Drawn />);

    const [
      ,
      ,
      third,
    ] = all(DOT);

    // No pointer, which would colour the dot under it.
    third?.focus();

    await userEvent.keyboard('{Enter}');
    await shows('Three');

    await expect.poll(() => {
      const colours = new Set(styles(DOT, 'color'));

      return colours.size;
    }).toBe(2);

    const [
      first,
      second,
      marked,
    ] = styles(DOT, 'color');

    expect(first).toBe(second);
    expect(marked).not.toBe(first);
  });

  it('stretches the dot of the page in view, as far as the page is in view', async () => {
    await stage.draw(<Carousel label="Halves" items={HALVES} />);

    const mark = '.burni-carousel__mark';
    const [, before] = styles(mark, 'width');
    const viewport = one('.burni-carousel__viewport');

    viewport.style.scrollSnapType = 'none';

    // All in one go, and again until the machine has measured its pages: before that, two of them lie a pixel apart.
    await expect.poll(() => {
      viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
      viewport.dispatchEvent(new Event('scroll'));

      return styles(mark, 'width')
        .map(Number.parseFloat)
        .map(Math.round);
    }).toEqual([13, 13]);

    expect(before).toBe('7px');
  });

  it('keeps its dots right when its box takes another size', async () => {
    await stage.draw(<Drawn defaultPage={2} />);

    for (const width of WIDTHS) {
      stage.host().style.width = width;

      // The machine measures its pages again a frame or more after the box has changed.
      await expect.poll(() => {
        return styles('.burni-carousel__mark', 'width');
      }).toEqual([
        '7px',
        '7px',
        '18px',
        '7px',
        '7px',
      ]);
    }
  });

  it('goes back to the start when only one slide is left', async () => {
    await stage.draw(<Carousel label="Halves" items={HALVES} />);

    const viewport = one(VIEWPORT);
    const heard = vi.fn<() => void>();

    viewport.style.scrollSnapType = 'none';
    viewport.scrollTo({ left: viewport.scrollWidth });

    await expect.poll(() => {
      return viewport.scrollLeft;
    }).toBeGreaterThan(0);

    viewport.addEventListener('scroll', heard);
    await stage.draw(<Carousel label="Halves" items={HALVES.slice(1)} />);

    await expect.poll(() => {
      return heard.mock.calls.length;
    }).toBeGreaterThan(0);

    const dots = all(DOT);

    expect(viewport.scrollLeft).toBe(0);
    expect(dots).toHaveLength(0);
  });

  it('shares the width between its slides, with a gap', async () => {
    await stage.draw(<Drawn slidesPerPage={2} />);

    const [one_, two] = all(SLIDE)
      .map((slide) => {
        return slide.getBoundingClientRect();
      });
    const viewport = one(VIEWPORT).getBoundingClientRect();
    const gap = (two?.left ?? 0) - (one_?.right ?? 0);

    expect(viewport.width).toBe(600);
    expect(one_?.width).toBe(292);
    expect(gap).toBe(12);
  });

  it('takes Tab past the slides that are off the view', async () => {
    await stage.draw(<Drawn items={linked} />);
    await userEvent.tab();

    const inSlide = document.activeElement?.textContent;

    await userEvent.tab();

    const [mark] = styles(DOT, 'outline-style');
    const after = focusedName();

    expect(inSlide).toBe('One');
    expect(after).toBe('Previous page');
    expect(mark).toBe('none');

    await userEvent.tab();

    const [ring] = styles(DOT, 'outline-style');

    expect(ring).toBe('solid');
  });

  it('turns its pages from the keyboard, the other way round from right to left', async () => {
    const turn = async (key: string): Promise<void> => {
      await scrolled(async () => {
        await userEvent.keyboard(key);
      });
    };

    await stage.draw(<Drawn />);
    await userEvent.tab();

    const [ring] = styles(VIEWPORT, 'outline-style');

    expect(ring).toBe('solid');

    await turn('{ArrowRight}');
    await shows('Two');
    await turn('{ArrowLeft}');
    await shows('One');

    await turn('{End}');

    await shows('Five');

    await turn('{Home}');

    await shows('One');
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}x');
    await shows('One');
  });

  it('runs from right to left', async () => {
    await stage.draw(<Material dir="rtl"><Drawn slidesPerPage={2} /></Material>);
    await shows('One', 'Two');

    const [first, second] = all(SLIDE)
      .map((slide) => {
        return slide.getBoundingClientRect().left;
      });
    const forward = one(NEXT).getBoundingClientRect().left;
    const back = one(PREVIOUS).getBoundingClientRect().left;

    expect(first).toBeGreaterThan(second ?? 0);
    expect(forward).toBeLessThan(back);

    await userEvent.click(one(NEXT));
    await shows('Three', 'Four');

    one(VIEWPORT).focus();

    await userEvent.keyboard('{ArrowLeft}');
    await shows('Four', 'Five');
    await userEvent.keyboard('{ArrowRight}');
    await shows('Three', 'Four');

    all(DOT)[1]?.focus();

    await userEvent.keyboard('{ArrowLeft}');
    await shows('Four', 'Five');

    const focused = focusedName();

    expect(focused).toBe('Go to page 3');
  });

  it('leaves the arrow keys to a field in a slide', async () => {
    await stage.draw(<Drawn items={noted} />);
    await userEvent.click(one(FIELD));
    await userEvent.keyboard('{Home}{ArrowRight}x');

    const field = one(FIELD);
    const value = field instanceof HTMLInputElement && field.value;
    const page = currentPage();

    expect(value).toBe('axbc');
    expect(page).toBe(0);
  });

  it('follows a swipe, and keeps the focus of the slide that left', async () => {
    await stage.draw(<Drawn items={linked} />);
    await userEvent.tab();

    const viewport = one(VIEWPORT);

    await gestures.touch(-360, 0);
    await shows('Two');

    const kept = document.activeElement === viewport;

    expect(kept).toBe(true);
  });

  it('stays under a finger that rests past half of the way, and settles once it lifts', async () => {
    await stage.draw(<Drawn />);

    const viewport = one(VIEWPORT);

    await finger('touchStart', 0);
    await moveFinger(-340);
    await nextFrame();

    const { scrollLeft: reached } = viewport;

    await waitFor(REST);

    const { scrollLeft: rested } = viewport;
    const page = currentPage();

    await finger('touchEnd');

    expect(reached).toBeGreaterThan(viewport.clientWidth / 2);
    expect(rested).toBe(reached);
    expect(page).toBe(0);

    await shows('Two');
  });

  it.each(['touchEnd', 'touchCancel'] as const)('settles after a second touch on its way: %s', async (end) => {
    await stage.draw(<Drawn />);
    await finger('touchStart', 0);
    await moveFinger(-340);
    await finger('touchEnd');
    await finger('touchStart', 0);
    await waitFor(REST);
    await finger(end);

    await shows('Two');

    const page = currentPage();

    expect(page).toBe(1);
  });

  it('holds the page it snapped to under a second finger, and follows that one too', async () => {
    await stage.draw(<Drawn />);

    const viewport = one(VIEWPORT);
    const ended = vi.fn<() => void>();

    viewport.addEventListener('scrollend', ended);

    await finger('touchStart', 0);
    await moveFinger(-340);
    await finger('touchEnd');

    const { scrollLeft: landed } = viewport;

    await finger('touchStart', 0);

    await expect.poll(() => {
      return ended.mock.calls.length;
    }).toBe(1);

    const { scrollLeft: snapped } = viewport;
    const moved = vi.fn<() => void>();

    viewport.addEventListener('scroll', moved);

    await waitFor(REST);

    const { scrollLeft: rested } = viewport;
    const page = currentPage();
    const moves = moved.mock.calls.length;

    await moveFinger(-340);
    await finger('touchEnd');

    expect(landed).toBeLessThan(snapped);
    expect(rested).toBe(snapped);
    expect(moves).toBe(0);
    expect(page).toBe(1);

    await shows('Three');

    const last = currentPage();

    expect(last).toBe(2);
  });

  it('stays on its last page for a swipe past it', async () => {
    await stage.draw(<Drawn />);

    await scrolled(() => {
      all(DOT)
        .at(-1)
        ?.click();
    });

    await shows('Five');
    await gestures.touch(-360, 0);
    await waitFor(REST);

    const page = currentPage();

    expect(page).toBe(4);

    await gestures.touch(360, 0);
    await shows('Four');
  });

  it('takes slides that come and go', async () => {
    await stage.draw(<Drawn items={plain.slice(0, 2)} />);
    await userEvent.click(one(NEXT));
    await shows('Two');

    await stage.draw(<Drawn />);
    await shows('Two');
    await userEvent.click(one(NEXT));
    await shows('Three');

    await stage.draw(<Drawn items={plain.slice(0, 2)} />);
    await shows('Two');

    const dots = all(DOT);
    const page = currentPage();

    expect(dots).toHaveLength(2);
    expect(page).toBe(1);
  });

  it('moves by itself, round and round, and stands still under the pointer', async () => {
    await stage.draw(<Drawn items={plain.slice(0, 2)} autoplay={QUICK} />);

    await expect.poll(currentPage).toBe(1);
    await expect.poll(currentPage).toBe(0);

    await userEvent.hover(one(VIEWPORT));

    const held = await pagesOver(QUICK * 4);

    expect(held).toBe(1);

    const at = currentPage();

    await elsewhere();

    await expect.poll(currentPage).not.toBe(at);
  });

  it('stands still while the focus is on it', async () => {
    await stage.draw(<Drawn autoplay={QUICK} />);

    one(NEXT).focus();

    const held = await pagesOver(QUICK * 4);

    expect(held).toBe(1);

    const at = currentPage();

    one(NEXT).blur();

    await expect.poll(currentPage).not.toBe(at);
  });

  it('stops and starts from its button, the pointer still on it', async () => {
    await stage.draw(<Drawn autoplay={QUICK} />);
    await userEvent.click(one(PAUSE));

    const stopped = await pagesOver(QUICK * 4);

    expect(stopped).toBe(1);

    await userEvent.click(one(START));

    const started = await pagesOver(QUICK * 5);

    expect(started).toBeGreaterThan(1);
  });

  it.each(['touch', 'mouse'] as const)('stops for a swipe, and stays on the page it reached: %s', async (source) => {
    await stage.draw(<Drawn autoplay={QUICK * 4} />);
    await gestures[source](-360, 0);
    await shows('Two');
    await elsewhere();

    const held = await pagesOver(QUICK * 6);
    const starts = all(START).length;

    expect(held).toBe(1);
    expect(starts).toBe(1);

    await userEvent.click(one(START));

    const turned = await pagesOver(QUICK * 6);

    expect(turned).toBeGreaterThan(1);
  });

  it.each(['touch', 'mouse'] as const)('keeps turning while the page is scrolled past it: %s', async (source) => {
    await stage.draw(<Drawn autoplay={QUICK * 2} />);
    await userEvent.hover(one(VIEWPORT));
    await gestures[source](0, -60);
    await elsewhere();

    const turned = await pagesOver(QUICK * 6);
    const pauses = all(PAUSE).length;

    expect(turned).toBeGreaterThan(1);
    expect(pauses).toBe(1);
  });

  it('says that it stopped when the tab was hidden', async () => {
    await stage.draw(<Drawn autoplay={QUICK} />);

    vi.spyOn(document, 'visibilityState', 'get')
      .mockReturnValue('hidden');

    document.dispatchEvent(new Event('visibilitychange'));

    await expect.poll(() => {
      return all(START).length;
    }).toBe(1);
  });

  it('neither moves by itself nor slides for a reader who asked for less motion', async () => {
    const query = Object.assign(new EventTarget(), {
      media: '',
      matches: true,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
    });

    vi.spyOn(window, 'matchMedia')
      .mockReturnValue(query);

    await stage.draw(<Drawn autoplay={QUICK} />);

    const still = await pagesOver(QUICK * 4);
    const buttons = all(PAUSE).length;
    const scrolled = vi.spyOn(one(VIEWPORT), 'scrollTo');

    await userEvent.click(one(NEXT));
    await shows('Two');

    const smooth: unknown = expect.objectContaining({ behavior: 'smooth' });

    expect(still).toBe(1);
    expect(buttons).toBe(0);
    expect(scrolled).toHaveBeenCalled();
    expect(scrolled).not.toHaveBeenCalledWith(smooth);
  });

  it.each(['ltr', 'rtl'] as const)('stands on its first page before it is painted: %s', async (dir) => {
    const heard = vi.fn<(page: number) => void>();
    const placed: (string | null)[][] = [];
    const places = new Set<number>();

    await stage.draw(
      <Material dir={dir}>
        <Watched
          defaultPage={2}
          onPageChange={heard}
          onPlaced={() => {
            placed.push(seen());
            places.add(one(VIEWPORT).scrollLeft);
          }}
        />
      </Material>,
    );

    for (let frame = 0; frame < FRAMES; frame += 1) {
      places.add(one(VIEWPORT).scrollLeft);
      await nextFrame();
    }

    const page = currentPage();
    const widths = styles('.burni-carousel__mark', 'width');
    const atOnce = placed.at(-1);

    expect(atOnce).toEqual(['Three']);
    expect(places.size).toBe(1);
    expect(page).toBe(2);
    expect(heard).not.toHaveBeenCalled();

    expect(widths).toEqual([
      '7px',
      '7px',
      '18px',
      '7px',
      '7px',
    ]);
  });

  it('starts on a last page that is not full', async () => {
    await stage.draw(<Drawn slidesPerPage={2} defaultPage={2} />);
    await shows('Four', 'Five');

    const page = currentPage();

    expect(page).toBe(2);
  });

  it('tells its owner the page that a swipe came to rest on', async () => {
    const heard = vi.fn<(page: number) => void>();

    await stage.draw(<Drawn defaultPage={2} onPageChange={heard} />);
    await finger('touchStart', 0);
    await moveFinger(-340);
    await waitFor(REST);

    const moving = heard.mock.calls.length;

    await finger('touchEnd');
    await shows('Four');

    expect(moving).toBe(0);
    expect(heard).toHaveBeenCalledExactlyOnceWith(3);
  });

  it('goes where its owner says, by a swipe and by a button', async () => {
    const heard = vi.fn<(page: number) => void>();

    await stage.draw(<Owned onPageChange={heard} />);
    await shows('Three');
    await gestures.touch(-360, 0);
    await shows('Four');
    await userEvent.click(one(PREVIOUS));
    await shows('Three');

    expect(heard.mock.calls).toEqual([[3], [2]]);

    await stage.draw(<Drawn page={0} />);
    await shows('One');
  });

  it('brings a page back that its owner did not take, every time', async () => {
    const heard = vi.fn<(page: number) => void>();

    await stage.draw(<Drawn page={2} onPageChange={heard} />);

    const turns = [1, 2];

    for (const times of turns) {
      await gestures.touch(-360, 0);

      await expect.poll(() => {
        return heard.mock.calls.length;
      }).toBe(times);

      await shows('Three');
    }

    const page = currentPage();

    expect(heard.mock.calls).toEqual([[3], [3]]);
    expect(page).toBe(2);
  });

  describe('from edge to edge', () => {
    const scene = names
      .map((name) => {
        const slide = {
          value: name,
          content: <div style={FULL}>{name}</div>,
        };

        return slide;
      });

    const placeOf = (selector: string): readonly number[] => {
      const {
        left,
        top,
        width,
        height,
      } = one(selector).getBoundingClientRect();

      const place = [
        left,
        top,
        width,
        height,
      ];

      return place
        .map(Math.round);
    };

    it.each([
      [
        'ltr',
        375,
        667,
      ],
      [
        'rtl',
        375,
        667,
      ],
      [
        'ltr',
        1440,
        900,
      ],
    ] as const)('fills its box with each slide, the controls over it: %s at %i by %i', async (dir, width, height) => {
      const host = stage.host();
      const room = { height: `${String(height)}px` };

      host.style.width = `${String(width)}px`;

      await stage.draw(
        <Material dir={dir}>
          <div style={room}>
            <Drawn
              items={scene}
              defaultPage={2}
              edgeToEdge
            />
          </div>
        </Material>,
      );

      await shows('Three');

      const box = placeOf('.burni-carousel');
      const viewport = placeOf(VIEWPORT);
      const slide = placeOf(`${SLIDE}:not([inert])`);
      const content = placeOf(`${SLIDE}:not([inert]) > div`);
      const [
        left = 0,
        top = 0,
        across = 0,
        down = 0,
      ] = placeOf('.burni-carousel__controls');
      const [
        boxLeft = 0,
        boxTop = 0,
        boxAcross = 0,
      ] = box;
      const size = box.slice(2);
      const offCentre = Math.abs(left + across / 2 - boxLeft - boxAcross / 2);
      const corners = styles(VIEWPORT, 'border-radius');

      expect(size).toEqual([width, height]);
      expect(viewport).toEqual(box);
      expect(slide).toEqual(box);
      expect(content).toEqual(box);
      expect(corners).toEqual(['0px']);
      expect(top + down).toBe(boxTop + height - 12);
      expect(offCentre).toBeLessThanOrEqual(1);
      expect(across).toBeLessThan(boxAcross - 24);

      await userEvent.click(one(NEXT));
      await shows('Four');
    });

    it('draws its focus ring inside', async () => {
      stage.host().style.height = '300px';
      await stage.draw(<Drawn items={scene} edgeToEdge />);
      await userEvent.tab();
      await still(VIEWPORT);

      const ring = [
        ...styles(VIEWPORT, 'outline-style'),
        ...styles(VIEWPORT, 'outline-width'),
        ...styles(VIEWPORT, 'outline-offset'),
      ];

      expect(ring).toEqual([
        'solid',
        '2px',
        '-2px',
      ]);
    });
  });
});
