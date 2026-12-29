import { type Column, Table } from '@burni-ui/react';
import { composeStories } from '@storybook/react-vite';
import { createRoot } from 'react-dom/client';
import {
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import * as stories from './Table.stories.tsx';

const {
  AppendPaging,
  FrozenColumn,
  NestedRows,
  Sorting,
} = composeStories(stories);

const ID_COLUMN: readonly Column<string>[] = [
  {
    key: 'id',
    header: 'Id',
    render: String,
  },
];

// Past what a row's own entrance moves it.
const ROW_RISE_PX = 10;

const scrollerOf = (): HTMLElement => {
  const scroller = page.getByRole('table').element().parentElement;

  if (scroller === null) {
    throw new Error('The bounded table has no scroller.');
  }

  return scroller;
};

it('carries its rows to their new places when it is sorted', async () => {
  await Sorting.run();
  await userEvent.click(page.getByRole('button', { name: /Turns/ }));

  await expect.poll(() => {
    const bodyRows = [...document.querySelectorAll<HTMLElement>('tbody > tr')];

    return bodyRows
      .some((row) => {
        return Math.abs(new DOMMatrix(getComputedStyle(row).transform).m42) > ROW_RISE_PX;
      });
  }, { interval: 16 }).toBe(true);
});

it('says it has scrolled, which lifts the head off the rows', async () => {
  await FrozenColumn.run();

  const scroller = scrollerOf();

  await userEvent.wheel(scroller, { direction: 'down' });

  await expect.poll(() => {
    return scroller.hasAttribute('data-scrolled-y');
  }).toBe(true);
});

it('turns its twisty with the reading order, and still points down when open', async () => {
  await NestedRows.run({ globals: { direction: 'rtl' } });

  const open = document.querySelector('.burni-table__twisty[aria-expanded="true"]');
  const glyph = open?.querySelector('svg');

  if (!open || !glyph) {
    throw new Error('The nested table drew no open twisty.');
  }

  expect(getComputedStyle(glyph).scale).toBe('-1 1');
  expect(getComputedStyle(open).rotate).toBe('-90deg');
});

it('says it is loading more at the end of what it holds, above the rows it skipped', async () => {
  await AppendPaging.run();

  const scroller = scrollerOf();

  scroller.scrollTop = scroller.scrollHeight;

  const more = page.getByText('Loading more sessions');

  await expect.element(more).toBeInTheDocument();

  const firstDrawn = document.querySelector<HTMLElement>('tbody > tr[aria-rowindex]');

  const firstIndex = Number(firstDrawn?.getAttribute('aria-rowindex'));

  expect(firstIndex).toBeGreaterThan(2);
  // The spacer holds the skipped rows' height, or the drawn ones would jump to the top.
  expect(firstDrawn?.offsetTop).toBeGreaterThan(scroller.clientHeight);
});

it('keeps a frozen column in place in the rows still on their way', async () => {
  await FrozenColumn.run({
    args: {
      ...FrozenColumn.args,
      async: true,
      count: 500,
    },
  });

  const scroller = scrollerOf();

  scroller.scrollTop = scroller.scrollHeight;

  await expect.poll(() => {
    const cell = document.querySelector('tr[data-pending] > td[data-frozen]');

    return cell === null ? undefined : getComputedStyle(cell).position;
  }).toBe('sticky');
});

it('survives losing most of its rows while it is scrolled to the last of them', async () => {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);

  const draw = (count: number): void => {
    const rows = Array.from({ length: count }, (_, index) => {
      return String(index);
    });

    root.render(
      <Table
        columns={ID_COLUMN}
        rows={rows}
        rowKey={String}
        async
        maxHeight="12rem"
      />,
    );
  };

  draw(400);

  // Its own table: an earlier story's can still be on the page.
  const scroller = await vi.waitFor(() => {
    const found = host.querySelector('table')?.parentElement;

    if (found === null || found === undefined) {
      throw new Error('The table is not drawn yet.');
    }

    return found;
  });

  // Rows are measured as they come into view, so the end moves until the last one is there.
  await vi.waitFor(() => {
    scroller.scrollTop = scroller.scrollHeight;

    const last = page.getByText('399', { exact: true }).query();

    expect(last).not.toBeNull();
  }, { timeout: 5000 });

  draw(3);

  const kept = page.getByText('2', { exact: true });

  await expect.element(kept).toBeInTheDocument();

  root.unmount();
  host.remove();
});
