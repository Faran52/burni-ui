import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { leaveByTab } from './popupUtils.ts';

describe('leaveByTab', () => {
  it('leaves a popup whose trigger is gone from the page', () => {
    const onLeave = vi.fn();

    render(
      <div
        role="toolbar"
        tabIndex={-1}
        onKeyDown={(event) => {
          leaveByTab(event, {
            stops: 'button',
            trigger: null,
            onLeave,
          });
        }}
      >
        <button type="button">Today</button>
      </div>,
    );

    const last = screen.getByRole('button');

    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });

    expect(onLeave).toHaveBeenCalledOnce();
  });
});
