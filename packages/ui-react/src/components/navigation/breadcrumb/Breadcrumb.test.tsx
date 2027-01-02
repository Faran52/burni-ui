import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Breadcrumb } from './Breadcrumb.tsx';

const TRAIL = [
  {
    label: 'Workspaces',
    href: '/',
  },
  {
    label: 'ai-manager',
    href: '/ai-manager',
  },
  { label: 'Sessions' },
] as const;

describe('Breadcrumb', () => {
  it('is a landmark a reader can jump to', () => {
    render(<Breadcrumb items={TRAIL} label="You are here" />);

    const youAreHereNavigation = screen.getByRole('navigation', { name: 'You are here' });

    expect(youAreHereNavigation).not.toBeNull();
  });

  it('marks the last crumb as where you already are, and does not link it', () => {
    render(<Breadcrumb items={TRAIL} />);

    const sessionsLink = screen.queryByRole('link', { name: 'Sessions' });

    expect(sessionsLink).toBeNull();

    const sessionsTextCurrent = screen.getByText('Sessions').getAttribute('aria-current');

    expect(sessionsTextCurrent).toBe('page');
  });

  it('takes a handler where there is no address to go to', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const items = [{
      label: 'Back',
      onClick,
    }, { label: 'Here' }];

    render(
      <Breadcrumb
        items={items}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Back' }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('keeps the separators out of the reading order', () => {
    render(<Breadcrumb items={TRAIL} separator="/" />);

    const isEvery = screen.getAllByText('/')
      .every((node) => {
        return node.getAttribute('aria-hidden') === 'true';
      });

    expect(isEvery).toBe(true);
  });

  it('draws a separator between two crumbs, and none after the last', () => {
    const { container } = render(<Breadcrumb items={TRAIL} separator="/" />);

    const trail = TRAIL
      .map(({ label }) => {
        return label;
      });

    expect(container.textContent).toBe(trail.join('/'));
  });
});
