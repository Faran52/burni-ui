import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { PaneDivider } from './PaneDivider.tsx';

const PANES = [
  {
    id: 'list',
    content: 'Sessions',
    minSize: 20,
  },
  {
    id: 'detail',
    content: 'Transcript',
  },
] as const;

describe('PaneDivider', () => {
  it('is a separator that reports where it sits', () => {
    const defaultSize = [30, 70];

    render(
      <PaneDivider
        panes={PANES}
        label="Resize the session list"
        defaultSize={defaultSize}
      />,
    );

    const handle = screen.getByRole('separator', { name: 'Resize the session list' });

    const handleValuenow = handle.getAttribute('aria-valuenow');

    expect(handleValuenow).toBe('30');
  });

  it('numbers its handles once there is more than one', () => {
    const panes = [...PANES, {
      id: 'meta',
      content: 'Metadata',
    }];
    const defaultSize = [
      30,
      40,
      30,
    ];

    render(
      <PaneDivider
        panes={panes}
        label="Resize pane"
        defaultSize={defaultSize}
      />,
    );

    const separatorList = screen.getAllByRole('separator')
      .map((handle) => {
        return handle.getAttribute('aria-label');
      });

    expect(separatorList).toEqual(['Resize pane 1', 'Resize pane 2']);
  });

  it('takes the keyboard, which is the whole reason it is not a bare drag target', async () => {
    const user = userEvent.setup();

    const defaultSize = [30, 70];

    render(
      <PaneDivider
        panes={PANES}
        label="Resize the session list"
        defaultSize={defaultSize}
      />,
    );

    await user.tab();

    expect(document.activeElement).toBe(screen.getByRole('separator'));
  });

  it('takes no tab stop while it is disabled', () => {
    const defaultSize = [30, 70];

    render(
      <PaneDivider
        panes={PANES}
        label="Resize the session list"
        defaultSize={defaultSize}
        disabled
      />,
    );

    const separatorTabindex = screen.getByRole('separator').getAttribute('tabindex');

    expect(separatorTabindex).toBeNull();
  });

  it('reports its sizes as a key moves it, and when the move is over', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1000, 400));

    const user = userEvent.setup();
    const onResize = vi.fn();
    const onResizeEnd = vi.fn();
    const defaultSize = [30, 70];

    render(
      <PaneDivider
        panes={PANES}
        label="Resize the session list"
        defaultSize={defaultSize}
        keyboardResizeBy={5}
        onResize={onResize}
        onResizeEnd={onResizeEnd}
      />,
    );

    await user.tab();
    await user.keyboard('{ArrowRight}');

    expect(onResize).toHaveBeenLastCalledWith([35, 65]);
    expect(onResizeEnd).toHaveBeenLastCalledWith([35, 65]);
  });

  it('reports the pane that Enter folds away and brings back', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1000, 400));

    const user = userEvent.setup();
    const onCollapse = vi.fn();
    const onExpand = vi.fn();
    const defaultSize = [30, 70];
    const [list, detail] = PANES;
    const folding = {
      ...list,
      collapsible: true,
    };
    const panes = [folding, detail];

    render(
      <PaneDivider
        panes={panes}
        label="Resize the session list"
        defaultSize={defaultSize}
        onCollapse={onCollapse}
        onExpand={onExpand}
      />,
    );

    await user.tab();
    await user.keyboard('{Enter}');

    const before = onExpand.mock.calls.length;

    await user.keyboard('{Enter}');

    expect(before).toBe(0);
    expect(onCollapse.mock.calls).toEqual([['list']]);
    expect(onExpand.mock.calls).toEqual([['list']]);
  });

  it('stands each pane at the size its owner gives', () => {
    const size = [40, 60];

    render(
      <PaneDivider
        panes={PANES}
        label="Resize the session list"
        size={size}
      />,
    );

    const at = screen.getByRole('separator').getAttribute('aria-valuenow');
    const ids = [...document.querySelectorAll('.burni-panes__pane')]
      .map((pane) => {
        return pane.getAttribute('data-id');
      });

    expect(at).toBe('40');
    expect(ids).toEqual(['list', 'detail']);
  });

  it('dims the grip of a handle that is off', () => {
    const { rerender } = render(<PaneDivider panes={PANES} label="Width" />);
    const grip = document.querySelector('.burni-panes__grip');
    const on = grip?.hasAttribute('data-disabled');

    rerender(
      <PaneDivider
        panes={PANES}
        label="Width"
        disabled
      />,
    );

    const off = grip?.hasAttribute('data-disabled');

    expect(on).toBe(false);
    expect(off).toBe(true);
  });
});
