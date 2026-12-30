import { Material, PaneDivider } from '@burni-ui/react';
import { createRoot, type Root } from 'react-dom/client';
import {
  afterEach,
  beforeEach,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import {
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';
import { setOut } from '../utils/transitionUtils.ts';

const GRIP = '.burni-panes__grip';

const PANES = [
  {
    id: 'list',
    content: 'Sessions',
    minSize: 20,
    collapsible: true,
    collapsedSize: 0,
  },
  {
    id: 'detail',
    content: 'Transcript',
    minSize: 20,
  },
];

const TALL = { height: '900px' };
const FRAME = { height: '200px' };

let host: HTMLElement;
let root: Root;

beforeEach(() => {
  host = document.body.appendChild(document.createElement('div'));
  host.style.height = '200px';
  root = createRoot(host);
});

afterEach(() => {
  root.unmount();
  host.remove();
});

it('reports the sizes a key moves it to, and splits evenly when nobody set one', async () => {
  const onResize = vi.fn();
  const onResizeEnd = vi.fn();

  root.render(
    <PaneDivider
      panes={PANES}
      label="Resize the list"
      keyboardResizeBy={10}
      onResize={onResize}
      onResizeEnd={onResizeEnd}
    />,
  );

  const divider = page.getByRole('separator');

  await expect.element(divider).toHaveAttribute('aria-valuenow', '50');

  await userEvent.tab();
  await userEvent.keyboard('{ArrowRight}');

  await vi.waitFor(() => {
    expect(onResize).toHaveBeenLastCalledWith([60, 40]);
  });

  expect(onResizeEnd).toHaveBeenLastCalledWith([60, 40]);
});

it('names the pane that Enter folds away, and again when it comes back', async () => {
  const onCollapse = vi.fn();
  const onExpand = vi.fn();

  root.render(
    <PaneDivider
      panes={PANES}
      label="Resize the list"
      onCollapse={onCollapse}
      onExpand={onExpand}
    />,
  );

  const divider = page.getByRole('separator');

  await expect.element(divider).toBeInTheDocument();
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');

  await vi.waitFor(() => {
    expect(onCollapse).toHaveBeenCalledWith('list');
  });

  await userEvent.keyboard('{Enter}');

  await vi.waitFor(() => {
    expect(onExpand).toHaveBeenCalledWith('list');
  });
});

it.each(['ltr', 'rtl'] as const)('follows the pointer and the arrow keys in %s', async (dir) => {
  root.render(
    <Material dir={dir}>
      <div style={FRAME}>
        <PaneDivider panes={PANES} label="Resize the list" />
      </div>
    </Material>,
  );

  const divider = page.getByRole('separator');

  await expect.element(divider).toBeInTheDocument();

  const handle = divider.element();
  const { width } = host.getBoundingClientRect();

  const middle = (): number => {
    const { left, right } = handle.getBoundingClientRect();

    return (left + right) / 2 / width;
  };

  const target = {
    x: width * 0.7,
    y: 5,
  };

  await userEvent.dragAndDrop(handle, host, { targetPosition: target });

  await expect.poll(middle).toBeCloseTo(0.7, 1);

  await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift}');

  await expect.poll(middle).toBeCloseTo(0.6, 1);
});

it('scrolls a pane its content is too tall for, with a ring of its own', async () => {
  const panes = [{
    id: 'list',
    content: <div style={TALL}>Sessions</div>,
  }, {
    id: 'detail',
    content: 'Transcript',
  }];

  root.render(<PaneDivider panes={panes} label="Resize the list" />);

  const text = page.getByText('Sessions');

  await expect.element(text).toBeInTheDocument();

  const pane = text.element().parentElement;

  await userEvent.tab();
  await userEvent.keyboard('{End}');

  await expect.poll(() => {
    return pane?.scrollTop;
  }).toBeGreaterThan(0);

  const ring = pane === null ? null : getComputedStyle(pane).outlineWidth;

  expect(document.activeElement).toBe(pane);
  expect(ring).toBe('2px');
});

it('takes what is in a folded pane out of the tab order, and puts it back', async () => {
  const panes = [{
    id: 'list',
    content: <button type="button">New session</button>,
    collapsible: true,
    collapsedSize: 0,
    minSize: 20,
  }, {
    id: 'detail',
    content: 'Transcript',
  }];

  root.render(<PaneDivider panes={panes} label="Resize the list" />);

  const divider = page.getByRole('separator');
  const inside = page.getByRole('button');

  await expect.element(divider).toBeInTheDocument();
  await userEvent.tab();
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');

  await expect.element(inside).not.toBeInTheDocument();

  await userEvent.keyboard('{Enter}');

  await expect.element(inside).toBeInTheDocument();
});

it('thickens its hairline softly under the pointer, and takes the accent for the keyboard', async () => {
  root.render(<PaneDivider panes={PANES} label="Resize the list" />);

  const divider = page.getByRole('separator');

  await expect.element(divider).toBeInTheDocument();
  await userEvent.unhover(document.body);
  await still(GRIP);

  const names = setOut(GRIP);

  const line = (): string => {
    const { width } = one(GRIP).getBoundingClientRect();

    return `${width.toFixed(0)} ${styles(GRIP, 'background-color').join('')}`;
  };

  const rest = line();

  await userEvent.hover(one('.burni-panes__handle'));
  await still(GRIP);

  const under = line();

  await userEvent.unhover(document.body);
  await userEvent.tab();
  await still(GRIP);

  const held = line();

  expect(rest).toMatch(/^1 /u);
  expect(under).toMatch(/^3 /u);
  expect(held).toMatch(/^3 /u);

  expect(new Set([
    rest,
    under,
    held,
  ]).size).toBe(3);

  expect(names).toEqual(new Set(['background-color', 'scale']));
});
