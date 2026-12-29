import { Pagination } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page as screen, userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

// The first page, one between, the last, and an empty list.
const PLACES = [
  [1, 90],
  [2, 90],
  [4, 90],
  [1, 0],
] as const;

const PREVIOUS = '[aria-label="Previous page"]';
const NEXT = '[aria-label="Next page"]';

const shown = (): string => {
  const [previous] = styles(PREVIOUS, 'visibility');
  const [next] = styles(NEXT, 'visibility');

  return `${String(previous)} ${String(next)}`;
};

describe('the range', () => {
  it('ends on the last row of the page, and of the list', async () => {
    const readings: (string | null)[] = [];

    for (const [page, count] of PLACES) {
      await stage.draw(
        <Pagination
          key={`${String(page)}-${String(count)}`}
          label="Rows"
          page={page}
          count={count}
          onPageChange={vi.fn()}
        />,
      );

      const { textContent } = one('.burni-pagination__range');

      readings.push(textContent);
    }

    expect(readings).toEqual([
      '1–25 of 90',
      '26–50 of 90',
      '76–90 of 90',
      '0–0 of 0',
    ]);
  });

  it('is worded by the caller, or not drawn', async () => {
    const wording = (from: number, to: number, count: number): string => {
      return `${String(from)}/${String(to)}/${String(count)}`;
    };

    await stage.draw(
      <Pagination
        label="Rows"
        page={1}
        count={90}
        onPageChange={vi.fn()}
        formatRange={wording}
      />,
    );

    const { textContent } = one('.burni-pagination__range');

    await stage.draw(
      <Pagination
        label="Rows"
        page={1}
        count={90}
        onPageChange={vi.fn()}
        showRange={false}
      />,
    );

    const ranges = all('.burni-pagination__range');

    expect(textContent).toBe('1/25/90');
    expect(ranges).toHaveLength(0);
  });
});

describe('the steps', () => {
  it('ask for the page either side', async () => {
    const onPageChange = vi.fn();

    await stage.draw(
      <Pagination
        label="Rows"
        page={2}
        count={90}
        onPageChange={onPageChange}
      />,
    );

    await userEvent.click(one(NEXT));
    await userEvent.click(one(PREVIOUS));

    expect(onPageChange.mock.calls).toEqual([[3], [1]]);
  });

  it('hide where there is nowhere to go, and keep their space', async () => {
    const readings: string[] = [];

    for (const [page, count] of PLACES) {
      await stage.draw(
        <Pagination
          key={`${String(page)}-${String(count)}`}
          label="Rows"
          page={page}
          count={count}
          onPageChange={vi.fn()}
        />,
      );

      const reading = shown();

      readings.push(reading);
    }

    const { offsetWidth } = one(NEXT);

    expect(readings).toEqual([
      'hidden visible',
      'visible visible',
      'visible hidden',
      'hidden hidden',
    ]);

    expect(offsetWidth).toBeGreaterThan(0);
  });

  it('point opposite ways, in the small ghost button', async () => {
    await stage.draw(
      <Pagination
        label="Rows"
        page={2}
        count={90}
        onPageChange={vi.fn()}
      />,
    );

    const steps = [PREVIOUS, NEXT].map(one);
    const drawings = steps
      .map((button) => {
        return button.querySelector('svg')?.innerHTML;
      });
    const looks = steps
      .map((button) => {
        return `${String(button.dataset.variant)} ${String(button.dataset.size)}`;
      });

    expect(drawings[0]).not.toBe(drawings[1]);
    expect(looks).toEqual(['ghost sm', 'ghost sm']);
  });
});

describe('the pages', () => {
  it('mark the one you are on, at one size with the rest', async () => {
    await stage.draw(
      <Pagination
        label="Rows"
        page={5}
        count={500}
        onPageChange={vi.fn()}
      />,
    );

    const current = one('[aria-current="page"]');
    const rest = all('.burni-button[data-index]:not([aria-current])');
    const [other] = rest;
    const [background] = styles('.burni-pagination__mark', 'background-color');
    const plain = other === undefined ? undefined : getComputedStyle(other).backgroundColor;
    const raised = getComputedStyle(current).backgroundImage;
    const widths = [current, ...rest]
      .map((button) => {
        return button.offsetWidth >= 28;
      });
    const heights = [current, ...rest]
      .map((button) => {
        return button.offsetHeight;
      });
    const distinct = new Set(heights);
    const variants = [current.dataset.variant, other?.dataset.variant];

    expect(current.textContent).toBe('5');
    expect(background).not.toBe(plain);
    expect(raised).toBe('none');
    expect(widths).not.toContain(false);
    expect(distinct.size).toBe(1);
    expect(variants).toEqual(['ghost', 'ghost']);
    expect(current.dataset.size).toBe('sm');
  });

  it('leave a gap for the ones not drawn, silent to a reader', async () => {
    await stage.draw(
      <Pagination
        label="Rows"
        page={10}
        count={500}
        onPageChange={vi.fn()}
      />,
    );

    const gaps = all('.burni-pagination__gap');
    const spoken = gaps
      .map((gap) => {
        const hidden = gap.getAttribute('aria-hidden');

        return `${gap.textContent} ${String(hidden)}`;
      });

    expect(spoken).toEqual(['… true', '… true']);
  });

  it('give way to a count when compact', async () => {
    await stage.draw(
      <Pagination
        label="Rows"
        page={2}
        count={90}
        onPageChange={vi.fn()}
        compact
      />,
    );

    const { textContent } = one('.burni-pagination__count');
    const pages = all('.burni-button[data-index]');

    await stage.draw(
      <Pagination
        key="none"
        label="Rows"
        page={1}
        count={0}
        onPageChange={vi.fn()}
        compact
      />,
    );

    const empty = one('.burni-pagination__count').textContent;

    expect(textContent).toBe('2 / 4');
    expect(pages).toHaveLength(0);
    expect(empty).toBe('1 / 1');
  });
});

describe('a change of page', () => {
  const draw = async (page: number, compact = false): Promise<void> => {
    await stage.draw(
      <Pagination
        label="Rows"
        page={page}
        count={500}
        compact={compact}
        onPageChange={vi.fn()}
      />,
    );
  };

  const moving = (selector: string): number => {
    return all(selector)
      .flatMap((element) => {
        return element.getAnimations();
      }).length;
  };

  it('carries the mark to the page, and moves nothing when it opens', async () => {
    await draw(1);

    const opening = moving('.burni-pagination__pages *');

    await draw(3);

    const { x } = one('.burni-pagination__mark').getBoundingClientRect();
    const slot = one('[aria-current="page"]').getBoundingClientRect();

    await draw(4);

    const travelling = moving('.burni-pagination__mark');

    expect(opening).toBe(0);
    expect(x).toBeLessThan(slot.x);
    expect(travelling).toBeGreaterThan(0);
  });

  it('turns the numbers that change, from the side they stand on', async () => {
    await draw(8);
    await draw(9);

    const [forward] = styles('[aria-current="page"] .burni-pagination__number', 'animation-name');

    await draw(8);

    const [back] = styles('[aria-current="page"] .burni-pagination__number', 'animation-name');

    expect(forward).not.toBe('none');
    expect(back).not.toBe('none');
    expect(back).not.toBe(forward);
  });

  it('turns the count when compact', async () => {
    await draw(8, true);
    await draw(9, true);

    const turning = moving('.burni-pagination__number');

    expect(turning).toBe(1);
  });
});

describe('the size control', () => {
  it('is drawn only for a caller who listens, small, and reads the size in use', async () => {
    await stage.draw(
      <Pagination
        label="Rows"
        page={1}
        count={90}
        onPageChange={vi.fn()}
      />,
    );

    const none = all('.burni-pagination__size');

    await stage.draw(
      <Pagination
        label="Rows"
        page={1}
        count={90}
        pageSize={50}
        onPageChange={vi.fn()}
        onPageSizeChange={vi.fn()}
      />,
    );

    const { textContent } = one('.burni-select__value');
    const small = all('.burni-pagination__size [data-size="sm"]');
    const named = screen.getByRole('combobox', { name: 'Rows per page' }).elements();

    expect(none).toHaveLength(0);
    expect(textContent).toBe('50');
    expect(named).toHaveLength(1);
    expect(small.length).toBeGreaterThan(0);
  });
});
