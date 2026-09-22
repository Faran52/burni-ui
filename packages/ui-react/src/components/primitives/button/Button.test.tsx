import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Button } from './Button.tsx';

describe('Button', () => {
  it('refuses the press it is already answering', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<Button busy onClick={onClick}>Saving</Button>);
    await user.click(screen.getByRole('button', { name: 'Saving' }));

    expect(onClick).not.toHaveBeenCalled();
  });

  it('says it is unavailable rather than removing itself from the order', () => {
    render(<Button busy onClick={vi.fn()}>Saving</Button>);

    expect(screen.getByRole('button').getAttribute('aria-disabled')).toBe('true');
  });

  it('is a button rather than a submit, unless asked', () => {
    render(<Button onClick={vi.fn()}>Go</Button>);

    expect(screen.getByRole('button').getAttribute('type')).toBe('button');
  });

  it('lets a machine put its own handler on the control', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<Button control={{ onClick }}>Open</Button>);
    await user.click(screen.getByRole('button', { name: 'Open' }));

    expect(onClick).toHaveBeenCalledOnce();
  });
});
