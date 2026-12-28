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
});
