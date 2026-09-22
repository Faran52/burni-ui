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

    expect(screen.getByRole('link')).not.toBeNull();
  });

  it('is a button when it does something', () => {
    render(<Card onClick={vi.fn()}>Body</Card>);

    expect(screen.getByRole('button')).not.toBeNull();
  });

  it('is neither when it only holds content', () => {
    render(<Card title="Sessions">Body</Card>);

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('stops being a link when it is disabled, rather than staying focusable', () => {
    render(<Card href="/sessions" disabled>Body</Card>);

    expect(screen.queryByRole('link')).toBeNull();
  });
});
