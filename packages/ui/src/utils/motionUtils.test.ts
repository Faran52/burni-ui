import {
  collapse,
  grab,
  motionCss,
  release,
  stagger,
} from '@linteljs/design-tokens';
import { animate, spring } from 'motion';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  fillBars,
  flipRows,
  morphThumb,
  prefersReducedMotion,
  recordRows,
  travel,
} from './motionUtils.ts';

import type * as Motion from 'motion';

vi.mock('motion', async (importOriginal) => {
  const motion = await importOriginal<typeof Motion>();

  const spied = {
    ...motion,
    animate: vi.fn(motion.animate),
  };

  return spied;
});

const REST = 0.002;
const SAMPLE_MS = 30;

describe('motion tokens', () => {
  it('runs a collapse on the collapse spring, ending where it comes to rest', () => {
    const generator = spring({
      keyframes: [0, 1],
      visualDuration: collapse.visualDuration,
      bounce: collapse.bounce,
    });
    let rest = 0;

    while (1 - generator.next(rest).value > REST) {
      rest += 1;
    }

    const count = Math.max(Math.round(rest / SAMPLE_MS), 2);
    const stops = Array.from({ length: count }, (_, index) => {
      return index === count - 1
        ? 1
        : Math.round(generator.next((rest * index) / (count - 1)).value * 10_000) / 10_000;
    });

    expect(motionCss['motion-collapse']).toBe(`${String(rest)}ms`);
    expect(motionCss['motion-collapse-ease']).toBe(`linear(${stops.join(', ')})`);
  });
});

const reduceMotion = (): void => {
  const query = window.matchMedia('all');

  vi.spyOn(query, 'matches', 'get').mockReturnValue(true);
  vi.spyOn(window, 'matchMedia').mockReturnValue(query);
};

const rowAt = (top: number): HTMLElement => {
  const row = document.createElement('div');

  vi.spyOn(row, 'offsetTop', 'get').mockReturnValue(top);

  return row;
};

const listOf = (...rows: readonly HTMLElement[]): HTMLElement => {
  const list = document.createElement('div');

  list.append(...rows);

  return list;
};

beforeEach(() => {
  vi.restoreAllMocks();
  vi.mocked(animate).mockClear();
});

describe('flipRows', () => {
  it('moves a row from where it was, and leaves a new or still one alone', () => {
    const moved = rowAt(0);
    const still = rowAt(40);
    const list = listOf(moved, still);

    // The first call has nothing to compare with, so it only takes the places down.
    flipRows(list);

    expect(animate).not.toHaveBeenCalled();

    vi.spyOn(moved, 'offsetTop', 'get').mockReturnValue(80);
    list.append(rowAt(120));
    flipRows(list);

    expect(animate).toHaveBeenCalledExactlyOnceWith(moved, { y: [-80, 0] }, expect.anything());
  });

  it('takes the places down again after each move, so the next starts from there', () => {
    const row = rowAt(0);
    const list = listOf(row);

    recordRows(list);
    vi.spyOn(row, 'offsetTop', 'get').mockReturnValue(80);
    flipRows(list);
    flipRows(list);

    expect(animate).toHaveBeenCalledOnce();
  });

  it('moves nothing for a reader who asked for less motion', () => {
    const row = rowAt(0);
    const list = listOf(row);

    recordRows(list);
    vi.spyOn(row, 'offsetTop', 'get').mockReturnValue(80);
    reduceMotion();
    flipRows(list);

    expect(animate).not.toHaveBeenCalled();
  });
});

describe('travel', () => {
  const REFERENCE = 'var(--gap)';

  // Reads as a browser would: the inline length, or the stylesheet's for the state of the attribute.
  const elementReading = (closed: string, open: string): HTMLElement => {
    const element = document.body.appendChild(document.createElement('div'));

    vi.spyOn(window, 'getComputedStyle')
      .mockImplementation(() => {
        const { style } = document.createElement('div');

        const ruled = element.hasAttribute('data-open') ? open : closed;
        const inline = element.style.getPropertyValue('--gap');

        style.setProperty('--gap', inline === '' ? ruled : inline);

        return style;
      });

    return element;
  };

  const openIt = (element: HTMLElement): void => {
    travel(element, {
      reference: REFERENCE,
      attribute: 'data-open',
      open: true,
    });
  };

  it('starts at the old length, and hands the property back to the stylesheet when it lands', async () => {
    const element = elementReading('0px', '20px');

    openIt(element);

    const pinned = element.style.getPropertyValue('--gap');

    expect(pinned).toBe('0px');
    expect(animate).toHaveBeenCalledWith(0, 20, expect.anything());

    await vi.waitFor(() => {
      const landed = element.style.getPropertyValue('--gap');

      expect(landed).toBe('');
    }, { timeout: 3000 });
  });

  it('drops the first travel when it is turned round part way', async () => {
    const element = elementReading('0px', '20px');

    const lengthOf = (): number => {
      const length = element.style.getPropertyValue('--gap');

      return Number.parseFloat(length);
    };

    openIt(element);

    await vi.waitFor(() => {
      const opening = lengthOf();

      expect(opening).toBeGreaterThan(0);
    });

    travel(element, {
      reference: REFERENCE,
      attribute: 'data-open',
      open: false,
    });

    const write = vi.spyOn(element.style, 'setProperty');

    await vi.waitFor(() => {
      const landed = element.style.getPropertyValue('--gap');

      expect(landed).toBe('');
    }, { timeout: 3000 });

    const lengths = write.mock.calls
      .map(([, value]) => {
        const length = String(value);

        return Number.parseFloat(length);
      });
    const falling = lengths
      .toSorted((left, right) => {
        return right - left;
      });

    expect(lengths.length).toBeGreaterThan(2);
    expect(lengths).toEqual(falling);
    const last = lengths.at(-1);

    expect(last).toBeCloseTo(0, 0);
  });

  it.each([
    [
      'two ends that read the same',
      '20px',
      '20px',
    ],
    [
      'a value that is not a length',
      'auto',
      '20px',
    ],
  ])('animates nothing between %s', (_, closed, open) => {
    const element = elementReading(closed, open);

    openIt(element);

    expect(animate).not.toHaveBeenCalled();
    const isOpen = element.hasAttribute('data-open');

    expect(isOpen).toBe(true);
  });

  it('lands at once for a reader who asked for less motion', () => {
    const element = elementReading('0px', '20px');

    reduceMotion();
    openIt(element);

    expect(animate).not.toHaveBeenCalled();
    const isOpen = element.hasAttribute('data-open');

    expect(isOpen).toBe(true);
  });
});

describe('prefersReducedMotion', () => {
  it.each([
    ['on a server, which has no window', undefined],
    ['in a window that cannot be asked', {}],
  ])('takes motion as wanted %s', (_, window) => {
    vi.stubGlobal('window', window);

    const reduced = prefersReducedMotion();

    vi.unstubAllGlobals();

    expect(reduced).toBe(false);
  });
});

describe('fillBars and morphThumb', () => {
  const control = (): HTMLElement => {
    const element = document.createElement('div');

    element.innerHTML = '<i data-part="fill"></i><i data-part="track"></i>';

    return element;
  };

  it('fills each bar from nothing, a little after the one before it, up to the thirteenth', () => {
    const list = document.createElement('div');

    for (let index = 0; index < 15; index += 1) {
      const bar = list.appendChild(document.createElement('i'));

      bar.dataset.part = 'fill';
    }

    const fillBar = vi.spyOn(Element.prototype, 'animate');

    fillBars(list);

    const { calls, contexts } = fillBar.mock;
    const bars = Array.from(list.children);
    const frames = new Set(calls
      .map(([keyframes]) => {
        return JSON.stringify(keyframes);
      }));
    const delays = calls
      .map(([, options]) => {
        return typeof options === 'object' ? options.delay : undefined;
      });
    const expected = bars
      .map((_, index) => {
        return Math.min(index, 12) * stagger * 1000;
      });

    fillBar.mockRestore();

    expect(contexts).toEqual(bars);
    expect([...frames]).toEqual(['[{"transform":"scaleX(0)","offset":0}]']);
    expect(delays).toEqual(expected);
  });

  it('grows the thumb and thickens the rail while it is held, and puts both back', () => {
    const element = document.createElement('div');

    element.innerHTML = '<i data-part="thumb"></i><i data-part="track"></i><i data-part="range"></i>';

    const [
      thumb,
      rail,
      range,
    ] = element.children;
    const thick = { height: '7px' };
    const thin = { height: '6px' };

    morphThumb(element, true);

    expect(vi.mocked(animate).mock.calls).toEqual([
      [
        thumb,
        expect.objectContaining({ width: '46px' }),
        grab,
      ],
      [
        rail,
        thick,
        grab,
      ],
      [
        range,
        thick,
        grab,
      ],
    ]);

    vi.mocked(animate).mockClear();
    morphThumb(element, false);

    expect(vi.mocked(animate).mock.calls).toEqual([
      [
        thumb,
        expect.objectContaining({ width: '28px' }),
        release,
      ],
      [
        rail,
        thin,
        release,
      ],
      [
        range,
        thin,
        release,
      ],
    ]);
  });

  it('morphs the rail of a control that has no thumb', () => {
    morphThumb(control(), true);

    expect(animate).toHaveBeenCalledOnce();
  });

  it('holds still for a reader who asked for less motion', () => {
    reduceMotion();
    const fillBar = vi.spyOn(Element.prototype, 'animate');

    fillBars(control());
    morphThumb(control(), true);

    const filled = fillBar.mock.calls.length;

    fillBar.mockRestore();

    expect(filled).toBe(0);
    expect(animate).not.toHaveBeenCalled();
  });

  // A ref is null until React attaches it, and an effect may read it then.
  it('does nothing with an element that is not there', () => {
    recordRows(null);
    flipRows(null);
    fillBars(null);
    morphThumb(null, true);

    const absent = [null, undefined];

    for (const missing of absent) {
      travel(missing, {
        reference: '--gap',
        attribute: 'data-open',
        open: true,
      });
    }

    expect(animate).not.toHaveBeenCalled();
  });
});
