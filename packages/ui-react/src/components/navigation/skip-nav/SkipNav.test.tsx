import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { SkipNav } from './SkipNav.tsx';

describe('SkipNav', () => {
  it('points at the element the app said holds the content', () => {
    render(<SkipNav targetId="main" />);

    const skipToContentLinkHref = screen.getByRole('link', { name: 'Skip to content' }).getAttribute('href');

    expect(skipToContentLinkHref).toBe('#main');
  });

  it('is the first thing the keyboard reaches', async () => {
    const user = userEvent.setup();

    render(
      <>
        <SkipNav targetId="main" />
        <a href="/sessions">Sessions</a>
      </>,
    );

    await user.tab();

    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Skip to content' }));
  });
});
