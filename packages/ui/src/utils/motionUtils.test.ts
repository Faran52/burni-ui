import {
  collapse,
  motionCss,
} from '@burni-ui/tokens';
import { animate, spring } from 'motion';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  prefersReducedMotion,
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

beforeEach(() => {
  vi.restoreAllMocks();
  vi.mocked(animate).mockClear();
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

describe('an element that is not there', () => {
  // A ref is null until React attaches it, and an effect may read it then.
  it('is left out of it', () => {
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
