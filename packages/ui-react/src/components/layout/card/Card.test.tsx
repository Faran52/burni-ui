import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Card } from './Card.tsx';

describe('Card', () => {
  it('is a link when it goes somewhere', () => {
    render(<Card href="/sessions">Body</Card>);

    const link = screen.getByRole('link');

    expect(link).not.toBeNull();
  });

  it('is a button when it does something', () => {
    render(<Card onClick={vi.fn()}>Body</Card>);

    const button = screen.getByRole('button');

    expect(button).not.toBeNull();
  });

  it('is neither when it only holds content', () => {
    render(<Card title="Sessions">Body</Card>);

    const button = screen.queryByRole('button');

    expect(button).toBeNull();

    const link = screen.queryByRole('link');

    expect(link).toBeNull();
  });

  it('stops being a link when it is disabled, rather than staying focusable', () => {
    render(<Card href="/sessions" disabled>Body</Card>);

    const link = screen.queryByRole('link');

    expect(link).toBeNull();
  });
});
