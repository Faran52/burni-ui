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

    expect(screen.getByRole('navigation', { name: 'You are here' })).not.toBeNull();
  });

  it('marks the last crumb as where you already are, and does not link it', () => {
    render(<Breadcrumb items={TRAIL} />);

    expect(screen.queryByRole('link', { name: 'Sessions' })).toBeNull();
    expect(screen.getByText('Sessions').getAttribute('aria-current')).toBe('page');
  });

  it('takes a handler where there is no address to go to', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Breadcrumb
        items={[{
          label: 'Back',
          onClick,
        }, { label: 'Here' }]}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Back' }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('keeps the separators out of the reading order', () => {
    render(<Breadcrumb items={TRAIL} separator="/" />);

    expect(screen.getAllByText('/').every((node) => {
      return node.getAttribute('aria-hidden') === 'true';
    })).toBe(true);
  });
});
