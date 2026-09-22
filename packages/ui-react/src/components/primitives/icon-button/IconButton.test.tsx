import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { IconButton } from './IconButton.tsx';

describe('IconButton', () => {
  it('names itself, because the mark inside it says nothing to a keyboard', async () => {
    const onClick = vi.fn();

    render(<IconButton label="Hide projects" onClick={onClick}><span>x</span></IconButton>);
    await userEvent.click(screen.getByRole('button', { name: 'Hide projects' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('announces a state only when it is a toggle', () => {
    const { rerender } = render(<IconButton label="Navigator"><span>n</span></IconButton>);

    expect(screen.getByRole('button').getAttribute('aria-pressed')).toBeNull();

    rerender(<IconButton label="Navigator" pressed><span>n</span></IconButton>);

    expect(screen.getByRole('button').getAttribute('aria-pressed')).toBe('true');
  });
});
