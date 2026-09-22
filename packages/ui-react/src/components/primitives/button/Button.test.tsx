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

  it('shows a spinner while busy, and says so, without losing its label', () => {
    const { container, rerender } = render(<Button busy>Archive</Button>);
    const button = screen.getByRole('button', { name: 'Archive' });

    expect(container.querySelector('.lnt-spinner')).not.toBeNull();
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.getAttribute('aria-disabled')).toBe('true');

    rerender(<Button>Archive</Button>);

    expect(container.querySelector('.lnt-spinner')).toBeNull();
  });

  it('stands the spinner over the label at any size, so the width holds', () => {
    const { container, rerender } = render(<Button busy size="sm">Archive</Button>);

    // The label is still there holding the width, it is only not drawn.
    expect(screen.getByRole('button', { name: 'Archive' })).not.toBeNull();
    expect(container.querySelector('.lnt-button__label')).not.toBeNull();

    rerender(<Button busy size="md">Archive</Button>);

    expect(container.querySelector('.lnt-button__label')).not.toBeNull();

    rerender(<Button size="md">Archive</Button>);

    expect(container.querySelector('.lnt-button__label')).toBeNull();
  });
});
