import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Pagination } from './Pagination.tsx';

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
});
