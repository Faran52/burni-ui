import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { LinkOverlay } from './LinkOverlay.tsx';

describe('LinkOverlay', () => {
  it('is named by its text however far the hit area stretches', () => {
    render(<LinkOverlay href="/sessions/1">Claude Code, 1,284 turns</LinkOverlay>);

    const claudeCode1LinkHref = screen.getByRole('link', { name: 'Claude Code, 1,284 turns' }).getAttribute('href');

    expect(claudeCode1LinkHref)
      .toBe('/sessions/1');
  });

  it('does not hand a new tab the opener', () => {
    render(<LinkOverlay href="https://zagjs.com" external>Zag</LinkOverlay>);

    const zagLinkRel = screen.getByRole('link', { name: 'Zag' }).getAttribute('rel');

    expect(zagLinkRel).toBe('noreferrer');
  });
});
