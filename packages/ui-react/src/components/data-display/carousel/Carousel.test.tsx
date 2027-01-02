import {
  carouselStyles as styles,
  part,
  type StyleArg,
  surface,
} from '@burni-ui/design';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { invariant } from 'es-toolkit';
import {
  type FC,
  useLayoutEffect,
  useRef,
} from 'react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Material } from '../../layout/material/Material.tsx';

import { Carousel } from './Carousel.tsx';

const slides = [
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
]
  .map((name) => {
    const slide = {
      value: name,
      content: <a href={`#${name}`}>{name}</a>,
    };

    return slide;
  });

const some = slides.slice(0, 2);

const reachable = (): (string | null)[] => {
  return screen.getAllByRole('group')
    .filter((group) => {
      return group.getAttribute('aria-roledescription') === 'slide' && group.closest('[inert]') === null;
    })
    .map((slide) => {
      return slide.getAttribute('aria-label');
    });
};

const pageNames = (): (string | null)[] => {
  return screen.getAllByRole('button', { name: /^Go to page/ })
    .map((dot) => {
      return dot.getAttribute('aria-label');
    });
};

const prefersStill = (): ((matches: boolean) => void) => {
  const query = Object.assign(new EventTarget(), {
    media: '',
    matches: true,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
  });

  vi.spyOn(window, 'matchMedia')
    .mockReturnValue(query);

  return (matches) => {
    query.matches = matches;
    query.dispatchEvent(new Event('change'));
  };
};

const WIDTH = 200;
const DELAY = 3000;

// happy-dom lays nothing out, and Zag finds its pages by where the slides stand.
const layOut = (slidesPerPage = 1): void => {
  const across = WIDTH / slidesPerPage;

  vi.useFakeTimers();

  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
    .mockReturnValue(WIDTH);

  vi.spyOn(Element.prototype, 'scrollWidth', 'get')
    .mockReturnValue(slides.length * across);

  vi.spyOn(Element.prototype, 'getBoundingClientRect')
    .mockImplementation(function rectOf(this: Element) {
      if (!this.matches('[aria-roledescription="slide"]')) {
        return new DOMRect(0, 0, WIDTH, 100);
      }

      const scrolled = this.parentElement?.scrollLeft ?? 0;
      const index = Number(this.getAttribute('data-index'));

      return new DOMRect(index * across - scrolled, 0, across, 100);
    });
};

const pass = async (time = 0): Promise<void> => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(time);
  });
};

const viewportOf = (): HTMLElement => {
  return screen.getByRole('group', { name: 'Releases' });
};

const named = (name: string): HTMLElement => {
  return screen.getByRole('button', { name });
};

const press = async (name: string): Promise<void> => {
  fireEvent.click(named(name));
  await pass();
};

const shownPage = (): string | null => {
  return screen.getByRole('button', { current: true })
    .getAttribute('aria-label');
};

const partOf = (name: string): Element => {
  const found = document.querySelector(`.burni-carousel__${name}`);

  invariant(found !== null, 'The carousel drew no such part.');

  return found;
};

const wears = (element: Element, style: StyleArg): boolean => {
  return part('', style).className
    .trim()
    .split(' ')
    .every((name) => {
      return element.classList.contains(name);
    });
};

const shares = (): string[] => {
  return screen.getAllByRole('button', { name: /^Go to page/ })
    .map((dot) => {
      return dot.style.getPropertyValue('--burni-carousel-share');
    });
};

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Carousel', () => {
  it('is a named region whose slides say their place', () => {
    render(<Carousel label="Releases" items={slides} />);

    const region = screen.getByRole('region', { name: 'Releases' });
    const description = region.getAttribute('aria-roledescription');
    const second = within(region)
      .getByRole('group', { name: '2 of 5' });

    expect(description).toBe('carousel');
    expect(second.textContent).toBe('Two');
  });

  it('leaves only the slides of its page within reach', () => {
    const { rerender } = render(<Carousel label="Releases" items={slides} />);

    const one = reachable();

    expect(one).toEqual(['1 of 5']);

    rerender(
      <Carousel
        label="Releases"
        items={slides}
        slidesPerPage={2}
      />,
    );

    const two = reachable();

    expect(two).toEqual(['1 of 5', '2 of 5']);
  });

  it('has a dot for each page, a last one that is not full included', () => {
    render(
      <Carousel
        label="Releases"
        items={slides}
        slidesPerPage={2}
      />,
    );

    const pages = pageNames();
    const current = screen.getByRole('button', { current: true })
      .getAttribute('aria-label');

    expect(pages).toEqual([
      'Go to page 1',
      'Go to page 2',
      'Go to page 3',
    ]);

    expect(current).toBe('Go to page 1');
  });

  it('has no controls when everything fits on one page', () => {
    render(
      <Carousel
        label="Releases"
        items={some}
        slidesPerPage={3}
        autoplay={4000}
      />,
    );

    const shown = reachable();
    const buttons = screen.queryAllByRole('button');

    expect(buttons).toHaveLength(0);
    expect(shown).toEqual(['1 of 2', '2 of 2']);
  });

  it('says its words in the language of the owner', () => {
    render(
      <Carousel
        label="Versionen"
        items={some}
        autoplay={4000}
        previousLabel="Zurück"
        nextLabel="Weiter"
        pauseLabel="Anhalten"
        slideLabel={(place, count) => {
          return `${String(place)} von ${String(count)}`;
        }}
        pageLabel={(page) => {
          return `Seite ${String(page)}`;
        }}
      />,
    );

    const shown = reachable();
    const names = screen.getAllByRole('button')
      .map((button) => {
        return button.getAttribute('aria-label');
      });

    expect(names).toEqual([
      'Zurück',
      'Seite 1',
      'Seite 2',
      'Weiter',
      'Anhalten',
    ]);

    expect(shown).toEqual(['1 von 2']);
  });

  it('offers to pause only when it moves by itself', async () => {
    const { rerender } = render(<Carousel label="Releases" items={slides} />);
    const none = screen.queryByRole('button', { name: 'Pause rotation' });

    expect(none).toBeNull();

    rerender(
      <Carousel
        label="Releases"
        items={slides}
        autoplay={4000}
      />,
    );

    const pause = screen.getByRole('button', { name: 'Pause rotation' });

    await userEvent.click(pause);

    const start = screen.queryByRole('button', { name: 'Start rotation' });

    expect(start).not.toBeNull();
  });

  it('has nothing to pause while the reader asks for less motion', () => {
    const setStill = prefersStill();

    render(
      <Carousel
        label="Releases"
        items={slides}
        autoplay={4000}
      />,
    );

    const asked = screen.queryByRole('button', { name: 'Pause rotation' });

    act(() => {
      setStill(false);
    });

    const after = screen.queryByRole('button', { name: 'Pause rotation' });

    expect(asked).toBeNull();
    expect(after).not.toBeNull();
  });

  it('steps through its pages and stops at either end', async () => {
    layOut();
    render(<Carousel label="Releases" items={slides} />);
    await pass();

    const previous = named('Previous page');
    const next = named('Next page');
    const spentAtFirst = [previous.getAttribute('aria-disabled'), next.getAttribute('aria-disabled')];
    const dimmedAtFirst = [wears(previous, styles.stepSpent), wears(next, styles.stepSpent)];

    await press('Previous page');

    const stayed = shownPage();

    await press('Next page');

    const second = shownPage();
    const reached = reachable();

    await press('Go to page 5');

    const spentAtLast = [previous.getAttribute('aria-disabled'), next.getAttribute('aria-disabled')];
    const dimmedAtLast = [wears(previous, styles.stepSpent), wears(next, styles.stepSpent)];
    const shaped = wears(previous, styles.step);

    expect(stayed).toBe('Go to page 1');
    expect(second).toBe('Go to page 2');
    expect(reached).toEqual(['2 of 5']);
    expect(spentAtFirst).toEqual(['true', null]);
    expect(dimmedAtFirst).toEqual([true, false]);
    expect(spentAtLast).toEqual([null, 'true']);
    expect(dimmedAtLast).toEqual([false, true]);
    expect(shaped).toBe(true);
  });

  it('fills the last page with the slides before it', async () => {
    layOut(2);

    render(
      <Carousel
        label="Releases"
        items={slides}
        slidesPerPage={2}
      />,
    );

    await pass();
    await press('Next page');

    const middle = reachable();

    await press('Next page');

    const last = reachable();

    expect(middle).toEqual(['3 of 5', '4 of 5']);
    expect(last).toEqual(['4 of 5', '5 of 5']);
  });

  it('sets the dot of the current page apart, and only that one', async () => {
    layOut();
    render(<Carousel label="Releases" items={slides} />);
    await pass();
    await press('Next page');

    const dots = screen.getAllByRole('button', { name: /^Go to page/ });
    const dotsApart = dots
      .map((dot) => {
        return wears(dot, styles.dotCurrent);
      });
    const marksApart = [...document.querySelectorAll('.burni-carousel__mark')]
      .map((mark) => {
        return wears(mark, styles.dotMarkCurrent);
      });
    const only = [
      false,
      true,
      false,
      false,
      false,
    ];

    expect(dotsApart).toEqual(only);
    expect(marksApart).toEqual(only);
  });

  it('names its parts for the styles of an app', () => {
    render(<Carousel label="Releases" items={slides} />);

    const viewport = partOf('viewport');
    const slide = partOf('slide');
    const dot = partOf('dot');
    const pager = partOf('pager');
    const controls = partOf('controls');
    const dots = partOf('dots');
    const scroller = viewportOf();
    const firstSlide = screen.getByRole('group', { name: '1 of 5' });
    const firstDot = named('Go to page 1');
    const nested = controls.contains(pager) && pager.contains(dots) && dots.contains(dot);

    expect(viewport).toBe(scroller);
    expect(slide).toBe(firstSlide);
    expect(dot).toBe(firstDot);
    expect(nested).toBe(true);
  });

  it('keeps the slides apart, with room for a focus ring at the edge', () => {
    render(<Carousel label="Releases" items={slides} />);

    const gap = screen.getByRole('region')
      .style.getPropertyValue('--slide-spacing');
    const room = viewportOf().style.paddingInline;

    expect(gap).toBe('12px');
    expect(room).toBe('2px');
  });

  it.each([
    [
      'ltr',
      'ArrowRight',
      'ArrowLeft',
    ],
    [
      'rtl',
      'ArrowLeft',
      'ArrowRight',
    ],
  ] as const)('turns its pages from the keyboard when it reads %s', async (dir, forward, back) => {
    layOut();

    render(
      <Material dir={dir}>
        <Carousel label="Releases" items={slides} />
      </Material>,
    );

    await pass();

    const viewport = viewportOf();
    const pages: (string | null)[] = [];
    const scrolledToo: boolean[] = [];

    const keys = [
      forward,
      forward,
      back,
      'End',
      back,
      'Home',
    ];

    for (const key of keys) {
      scrolledToo.push(fireEvent.keyDown(viewport, { key }));
      await pass();
      pages.push(shownPage());
    }

    expect(pages).toEqual([
      'Go to page 2',
      'Go to page 3',
      'Go to page 2',
      'Go to page 5',
      'Go to page 4',
      'Go to page 1',
    ]);

    expect(scrolledToo).not.toContain(true);
  });

  it.each([
    { key: 'a' },
    {
      key: 'ArrowRight',
      altKey: true,
    },
    {
      key: 'ArrowRight',
      ctrlKey: true,
    },
    {
      key: 'ArrowRight',
      metaKey: true,
    },
  ])('leaves a key that is not its own to the browser: %o', async (init) => {
    layOut();
    render(<Carousel label="Releases" items={slides} />);
    await pass();

    const left = fireEvent.keyDown(viewportOf(), init);

    await pass();

    const page = shownPage();

    expect(left).toBe(true);
    expect(page).toBe('Go to page 1');
  });

  it('leaves the arrow keys to what stands in a slide', async () => {
    layOut();
    render(<Carousel label="Releases" items={slides} />);
    await pass();

    const link = screen.getByRole('link', { name: 'One' });

    act(() => {
      link.focus();
    });

    await pass();

    const left = fireEvent.keyDown(link, { key: 'ArrowRight' });

    await pass();

    const page = shownPage();

    expect(left).toBe(true);
    expect(page).toBe('Go to page 1');
  });

  it('keeps the focus when the slide that holds it leaves', async () => {
    layOut();
    render(<Carousel label="Releases" items={slides} />);
    await pass();

    const viewport = viewportOf();
    const link = screen.getByRole('link', { name: 'One' });

    act(() => {
      link.focus();
    });

    const focus = vi.spyOn(viewport, 'focus');

    await press('Next page');

    expect(document.activeElement).toBe(viewport);
    expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
  });

  it('leaves the focus on the button that turned the page', async () => {
    layOut();
    render(<Carousel label="Releases" items={slides} />);
    await pass();

    const next = named('Next page');

    act(() => {
      next.focus();
    });

    await press('Next page');

    const page = shownPage();

    expect(page).toBe('Go to page 2');
    expect(document.activeElement).toBe(next);
  });

  it('leaves the focus on a button it went to from a slide', async () => {
    layOut();
    render(<Carousel label="Releases" items={slides} />);
    await pass();

    const next = named('Next page');

    act(() => {
      screen.getByRole('link', { name: 'One' })
        .focus();

      next.focus();
    });

    await press('Next page');

    expect(document.activeElement).toBe(next);
  });

  it('keeps the focus that a slide took as it was drawn', async () => {
    const Eager: FC = () => {
      const ref = useRef<HTMLInputElement>(null);

      useLayoutEffect(() => {
        ref.current?.focus();
      }, []);

      return <input ref={ref} aria-label="Note" />;
    };

    const items = [
      {
        value: 'Note',
        content: <Eager />,
      },
      ...slides,
    ];

    layOut();
    render(<Carousel label="Releases" items={items} />);

    const taken = document.activeElement === screen.getByRole('textbox', { name: 'Note' });

    await pass();
    await press('Next page');

    expect(taken).toBe(true);
    expect(document.activeElement).toBe(viewportOf());
  });

  it('moves its dots along with a swipe', async () => {
    layOut();
    render(<Carousel label="Releases" items={slides} />);
    await pass();

    const viewport = viewportOf();

    viewport.scrollLeft = WIDTH * 1.25;
    fireEvent.scroll(viewport);

    const moved = shares();

    expect(moved).toEqual([
      '0',
      '0.75',
      '0.25',
      '0',
      '0',
    ]);
  });

  it('scrolls without dots when everything fits on one page', () => {
    const onError = vi.fn((event: Event) => {
      event.preventDefault();
    });

    window.addEventListener('error', onError);

    render(
      <Carousel
        label="Releases"
        items={some}
        slidesPerPage={2}
      />,
    );

    fireEvent.scroll(viewportOf());
    window.removeEventListener('error', onError);

    expect(onError).not.toHaveBeenCalled();
  });

  it('turns by itself once each page has stood its time, and goes round', async () => {
    layOut();

    render(
      <Carousel
        label="Releases"
        items={slides}
        autoplay={DELAY}
      />,
    );

    await pass(DELAY - 1);

    const before = shownPage();

    await pass(1);

    const after = shownPage();

    await pass(DELAY * 4);

    const round = shownPage();

    await press('Previous page');

    const back = shownPage();

    expect(before).toBe('Go to page 1');
    expect(after).toBe('Go to page 2');
    expect(round).toBe('Go to page 1');
    expect(back).toBe('Go to page 5');
  });

  it.each([
    [
      'the pointer rests on its slides',
      'viewport',
      'pointerEnter',
      'pointerLeave',
    ],
    [
      'the focus is in its slides',
      'viewport',
      'focus',
      'blur',
    ],
    [
      'the pointer rests on its controls',
      'pager',
      'pointerEnter',
      'pointerLeave',
    ],
    [
      'the focus is in its controls',
      'pager',
      'focus',
      'blur',
    ],
  ] as const)('holds still while %s', async (_, name, enter, leave) => {
    layOut();

    render(
      <Carousel
        label="Releases"
        items={slides}
        autoplay={DELAY}
      />,
    );

    await pass();
    fireEvent[enter](partOf(name));
    await pass(DELAY * 2);

    const held = shownPage();
    const pause = screen.queryByRole('button', { name: 'Pause rotation' });

    fireEvent[leave](partOf(name));
    await pass(DELAY);

    const resumed = shownPage();

    expect(held).toBe('Go to page 1');
    expect(pause).not.toBeNull();
    expect(resumed).toBe('Go to page 2');
  });

  it('stands still once paused, until it is started again', async () => {
    layOut();

    render(
      <Carousel
        label="Releases"
        items={slides}
        autoplay={DELAY}
      />,
    );

    await pass();
    await press('Pause rotation');
    await pass(DELAY * 2);

    const paused = shownPage();

    await press('Start rotation');
    await pass(DELAY);

    const started = shownPage();

    expect(paused).toBe('Go to page 1');
    expect(started).toBe('Go to page 2');
  });

  describe('under a hand while it rotates', () => {
    const at = (clientX: number, clientY: number): TouchEventInit => {
      const point = {
        clientX,
        clientY,
      } as Touch;
      const init = { touches: [point] };

      return init;
    };

    const drag = (across: number, down: number): void => {
      const viewport = viewportOf();

      fireEvent.touchStart(viewport, at(200, 100));
      fireEvent.touchMove(viewport, at(200 + across, 100 + down));
    };

    const wheel = (across: number, down: number): void => {
      fireEvent.wheel(viewportOf(), {
        deltaX: across,
        deltaY: down,
      });
    };

    const begin = async (): Promise<void> => {
      layOut();

      render(
        <Carousel
          label="Releases"
          items={slides}
          autoplay={DELAY}
        />,
      );

      await pass();
    };

    it.each([
      [
        'a swipe on',
        drag,
        -60,
        50,
      ],
      [
        'a swipe back',
        drag,
        60,
        -50,
      ],
      [
        'a wheel on',
        wheel,
        60,
        -50,
      ],
      [
        'a wheel back',
        wheel,
        -60,
        50,
      ],
    ])('stops for %s, and starts from its button', async (name, move, across, down) => {
      await begin();
      move(across, down);
      await pass(DELAY * 2);

      const held = shownPage();

      await press('Start rotation');
      await pass(DELAY);

      const started = shownPage();

      expect(held).toBe('Go to page 1');
      expect(started).toBe('Go to page 2');
    });

    it.each([
      [
        'a drag down the page',
        drag,
        50,
        -60,
      ],
      [
        'a drag up the page',
        drag,
        -50,
        60,
      ],
      [
        'a drag as far down as across',
        drag,
        60,
        60,
      ],
      [
        'a wheel down the page',
        wheel,
        50,
        60,
      ],
      [
        'a wheel up the page',
        wheel,
        -50,
        -60,
      ],
    ])('keeps turning for %s', async (name, move, across, down) => {
      await begin();
      move(across, down);
      await pass(DELAY);

      const page = shownPage();
      const pause = screen.queryByRole('button', { name: 'Pause rotation' });

      expect(page).toBe('Go to page 2');
      expect(pause).not.toBeNull();
    });

    it('stops for a wheel under a pointer that already holds it', async () => {
      await begin();
      fireEvent.pointerEnter(viewportOf());
      await pass();
      wheel(60, 0);
      fireEvent.pointerLeave(viewportOf());
      await pass(DELAY * 2);

      const page = shownPage();
      const start = screen.queryByRole('button', { name: 'Start rotation' });

      expect(page).toBe('Go to page 1');
      expect(start).not.toBeNull();
    });

    it('stays on the page that the swipe reached', async () => {
      await begin();
      await pass(DELAY / 2);

      const viewport = viewportOf();

      drag(-60, 0);
      await pass();
      viewport.scrollLeft = WIDTH * 2;
      fireEvent.scroll(viewport);
      await pass(DELAY * 2);

      const held = shownPage();

      fireEvent.touchEnd(viewport, { touches: [] });
      fireEvent(viewport, new Event('scrollend'));
      await pass(DELAY * 2);

      const page = shownPage();

      expect(held).toBe('Go to page 1');
      expect(page).toBe('Go to page 3');
    });
  });

  it('leaves the page to its buttons once one is pressed, a swipe just before it or not', async () => {
    layOut();
    render(<Carousel label="Releases" items={slides} />);
    await pass();

    const viewport = viewportOf();

    fireEvent.touchMove(viewport, { touches: [] });
    await press('Next page');
    await pass(DELAY);
    viewport.scrollLeft = 0;
    fireEvent(viewport, new Event('scrollend'));
    await pass(DELAY);

    const page = shownPage();

    expect(page).toBe('Go to page 2');
  });

  it('takes the page of a swipe only once it has come to rest', async () => {
    layOut();
    render(<Carousel label="Releases" items={slides} />);
    await pass(DELAY);

    const viewport = viewportOf();

    fireEvent.touchMove(viewport, { touches: [] });
    viewport.scrollLeft = WIDTH;
    fireEvent.scroll(viewport);
    await pass();

    const moving = shownPage();

    fireEvent(viewport, new Event('scrollend'));
    await pass();

    const rested = shownPage();

    expect(moving).toBe('Go to page 1');
    expect(rested).toBe('Go to page 2');
  });

  it('offers to start again after the tab was hidden', async () => {
    layOut();

    render(
      <Carousel
        label="Releases"
        items={slides}
        autoplay={DELAY}
      />,
    );

    await pass();

    vi.spyOn(document, 'visibilityState', 'get')
      .mockReturnValue('hidden');

    fireEvent(document, new Event('visibilitychange'));
    await pass(DELAY * 2);

    const start = screen.queryByRole('button', { name: 'Start rotation' });
    const page = shownPage();

    expect(start).not.toBeNull();
    expect(page).toBe('Go to page 1');
  });

  it('does not turn while the reader asks for less motion', async () => {
    layOut();
    prefersStill();

    render(
      <Carousel
        label="Releases"
        items={slides}
        autoplay={DELAY}
      />,
    );

    await pass(DELAY * 2);

    const page = shownPage();

    expect(page).toBe('Go to page 1');
  });

  it('announces its slides unless it turns by itself', () => {
    const { rerender } = render(
      <Carousel
        label="Releases"
        items={some}
        slidesPerPage={2}
        autoplay={DELAY}
      />,
    );

    const still = viewportOf().getAttribute('aria-live');

    rerender(
      <Carousel
        key="turning"
        label="Releases"
        items={some}
        autoplay={DELAY}
      />,
    );

    const turning = viewportOf().getAttribute('aria-live');

    expect(still).toBe('polite');
    expect(turning).toBe('off');
  });

  it.each([
    ['ltr', WIDTH * 2],
    ['rtl', WIDTH * -2],
  ] as const)('stands on its first page at once when it reads %s', (dir, place) => {
    const heard = vi.fn<(page: number) => void>();

    layOut();

    const { unmount } = render(
      <Material dir={dir}>
        <Carousel
          label="Releases"
          items={slides}
          defaultPage={2}
          onPageChange={heard}
        />
      </Material>,
    );

    const { scrollLeft } = viewportOf();
    const page = shownPage();
    const within_ = reachable();

    unmount();

    expect(scrollLeft).toBe(place);
    expect(page).toBe('Go to page 3');
    expect(within_).toEqual(['3 of 5']);
    expect(heard).not.toHaveBeenCalled();
  });

  it('starts on a last page that is not full', () => {
    render(
      <Carousel
        label="Releases"
        items={slides}
        slidesPerPage={2}
        defaultPage={2}
      />,
    );

    const page = shownPage();
    const last = reachable();

    expect(page).toBe('Go to page 3');
    expect(last).toEqual(['4 of 5', '5 of 5']);
  });

  it('tells the page it goes to, counted from zero', async () => {
    const heard = vi.fn<(page: number) => void>();

    layOut();

    render(
      <Carousel
        label="Releases"
        items={slides}
        onPageChange={heard}
      />,
    );

    await pass();
    await press('Next page');

    expect(heard).toHaveBeenCalledExactlyOnceWith(1);
  });

  it('stays on the page of its owner, and scrolls back to it each time', async () => {
    layOut();

    render(
      <Carousel
        label="Releases"
        items={slides}
        page={1}
      />,
    );

    await pass(DELAY);

    const scrolled = vi.spyOn(viewportOf(), 'scrollTo');

    await press('Next page');

    const once = scrolled.mock.calls.length;

    await press('Next page');

    const page = shownPage();

    expect(page).toBe('Go to page 2');
    expect(once).toBe(1);
    expect(scrolled).toHaveBeenCalledTimes(2);

    expect(scrolled).toHaveBeenLastCalledWith({
      left: WIDTH,
      behavior: 'smooth',
    });
  });

  it('scrolls once to a page that nobody has to take back', async () => {
    layOut();
    render(<Carousel label="Releases" items={slides} />);
    await pass(DELAY);

    const scrolled = vi.spyOn(viewportOf(), 'scrollTo');

    await press('Next page');

    expect(scrolled).toHaveBeenCalledTimes(1);
  });

  it('fills its box from edge to edge only when asked', () => {
    const edges = (): boolean[] => {
      const root = wears(screen.getByRole('region'), styles.rootEdge);
      const viewport = wears(partOf('viewport'), styles.viewportEdge);
      const controls = wears(partOf('controls'), styles.controlsEdge);
      const glass = wears(partOf('controls'), surface.glass);
      const dot = wears(named('Go to page 2'), styles.dotEdge);

      const worn = [
        root,
        viewport,
        controls,
        glass,
        dot,
      ];

      return worn;
    };

    const { rerender } = render(<Carousel label="Releases" items={slides} />);
    const before = edges();

    rerender(
      <Carousel
        label="Releases"
        items={slides}
        edgeToEdge
      />,
    );

    const after = edges();
    const gap = screen.getByRole('region')
      .style.getPropertyValue('--slide-spacing');
    const room = viewportOf().style.paddingInline;

    expect(before).not.toContain(true);
    expect(after).not.toContain(false);
    expect(gap).toBe('0px');
    expect(room).toBe('0px');
  });
});
