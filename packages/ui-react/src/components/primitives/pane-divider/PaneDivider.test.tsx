import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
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
    render(
      <PaneDivider
        panes={PANES}
        label="Resize the session list"
        defaultSize={[30, 70]}
      />,
    );

    const handle = screen.getByRole('separator', { name: 'Resize the session list' });

    expect(handle.getAttribute('aria-valuenow')).toBe('30');
  });

  it('numbers its handles once there is more than one', () => {
    render(
      <PaneDivider
        panes={[...PANES, {
          id: 'meta',
          content: 'Metadata',
        }]}
        label="Resize pane"
        defaultSize={[30, 40, 30]}
      />,
    );

    expect(screen.getAllByRole('separator').map((handle) => {
      return handle.getAttribute('aria-label');
    })).toEqual(['Resize pane 1', 'Resize pane 2']);
  });

  it('takes the keyboard, which is the whole reason it is not a bare drag target', async () => {
    const user = userEvent.setup();

    render(
      <PaneDivider
        panes={PANES}
        label="Resize the session list"
        defaultSize={[30, 70]}
      />,
    );
    await user.tab();

    expect(document.activeElement).toBe(screen.getByRole('separator'));
  });

  it('takes no tab stop while it is disabled', () => {
    render(
      <PaneDivider
        panes={PANES}
        label="Resize the session list"
        defaultSize={[30, 70]}
        disabled
      />,
    );

    expect(screen.getByRole('separator').getAttribute('tabindex')).toBeNull();
  });
});
