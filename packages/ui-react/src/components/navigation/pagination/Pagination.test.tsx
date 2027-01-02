import { paginationStyles as styles, part } from '@burni-ui/design';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Pagination } from './Pagination.tsx';

import type { ReactElement } from 'react';

describe('Pagination', () => {
  it('names the nav, so two on one page are told apart', () => {
    render(
      <Pagination
        page={1}
        onPageChange={vi.fn()}
        count={100}
        label="Sessions"
      />,
    );

    const sessionsNavigation = screen.getByRole('navigation', { name: 'Sessions' });

    expect(sessionsNavigation).not.toBeNull();
  });

  it('counts rows rather than pages, and says which it is showing', () => {
    render(
      <Pagination
        page={1}
        onPageChange={vi.fn()}
        count={384}
        pageSize={25}
        label="Rows"
      />,
    );

    expect(screen.getByRole('navigation').textContent).toContain('of 384');
  });

  it('moves to the page a reader pressed', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <Pagination
        page={1}
        onPageChange={onPageChange}
        count={100}
        label="Rows"
      />,
    );

    // The machine names a page button rather than leaving it as a bare digit.
    await user.click(screen.getByRole('button', { name: 'page 2' }));

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('reports the page size a reader picked, as a number', async () => {
    const user = userEvent.setup();
    const onPageSizeChange = vi.fn();
    const pageSizeOptions = [25, 50];

    render(
      <Pagination
        page={1}
        onPageChange={vi.fn()}
        pageSize={25}
        pageSizeOptions={pageSizeOptions}
        onPageSizeChange={onPageSizeChange}
        count={100}
        label="Rows"
      />,
    );

    await user.click(screen.getByRole('combobox'));

    const fifty = await screen.findByRole('option', { name: '50' });

    await user.click(fifty);

    expect(onPageSizeChange).toHaveBeenCalledWith(50);
  });

  it('marks the page it is on, and no other', () => {
    render(
      <Pagination
        page={2}
        onPageChange={vi.fn()}
        count={100}
        label="Rows"
      />,
    );

    const marked = screen.getAllByRole('button')
      .filter((button) => {
        return button.querySelector('.burni-pagination__mark') !== null;
      })
      .map((button) => {
        return button.textContent;
      });

    expect(marked).toEqual(['2']);
  });

  it('counts from the first row it shows, and from none when there are none', () => {
    const { rerender } = render(
      <Pagination
        page={2}
        onPageChange={vi.fn()}
        count={30}
        pageSize={10}
        label="Rows"
      />,
    );
    const second = document.querySelector('.burni-pagination__range')?.textContent;

    rerender(
      <Pagination
        page={1}
        onPageChange={vi.fn()}
        count={0}
        compact
        label="Rows"
      />,
    );

    const empty = document.querySelector('.burni-pagination__range')?.textContent;
    const pages = document.querySelector('.burni-pagination__count')?.textContent;

    expect(second).toBe('11–20 of 30');
    expect(empty).toBe('0–0 of 0');
    expect(pages).toBe('1 / 1');
  });

  it('dims the step that leads nowhere, and only that one', () => {
    const { className } = part('', styles.stepSpent);

    const spent = `[class~="${className.trim()}"]`;

    const spentSteps = (): (string | null)[] => {
      const steps = [...document.querySelectorAll(spent)];

      return steps
        .map((element) => {
          return element.getAttribute('aria-label');
        });
    };

    const pages = (page: number): ReactElement => {
      return (
        <Pagination
          page={page}
          onPageChange={vi.fn()}
          count={30}
          pageSize={10}
          label="Rows"
        />
      );
    };

    const { rerender } = render(pages(1));
    const first = spentSteps();

    rerender(pages(2));

    const middle = spentSteps();

    rerender(pages(3));

    const last = spentSteps();

    expect(first).toEqual(['Previous page']);
    expect(middle).toEqual([]);
    expect(last).toEqual(['Next page']);
  });

  it('gives each of its gaps an id of its own', () => {
    render(
      <Pagination
        page={20}
        pageSize={10}
        onPageChange={vi.fn()}
        count={400}
        label="Rows"
      />,
    );

    const ids = [...document.querySelectorAll('.burni-pagination__gap')]
      .map((gap) => {
        return gap.id;
      });

    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
  });
});
