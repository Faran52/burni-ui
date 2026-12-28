import { PaneDivider } from '@linteljs/design-react';
import { createRoot, type Root } from 'react-dom/client';
import {
  afterEach,
  beforeEach,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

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
