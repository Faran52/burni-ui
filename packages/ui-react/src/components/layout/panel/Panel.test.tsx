import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Panel } from './Panel.tsx';

describe('Panel', () => {
  it('heads the surface with a heading, so the page can be navigated by its sections', () => {
    render(<Panel title="Usage"><p>Body</p></Panel>);

    const usageHeading = screen.getByRole('heading', { name: 'Usage' });

    expect(usageHeading).not.toBeNull();
  });

  it('leaves no empty heading behind when it has no title', () => {
    render(<Panel><p>Body</p></Panel>);

    const heading = screen.queryByRole('heading');

    expect(heading).toBeNull();
  });

  it('draws a higher heading as a title rather than an eyebrow', () => {
    const { rerender } = render(<Panel title="Usage"><p>Body</p></Panel>);
    const eyebrow = screen.getByRole('heading', { level: 4 }).className;

    rerender(<Panel title="Usage" titleAs="h3"><p>Body</p></Panel>);

    expect(screen.getByRole('heading', { level: 3 }).className).not.toBe(eyebrow);
  });

  it('draws an h2 a step above an h3', () => {
    const { rerender } = render(<Panel title="Usage" titleAs="h3"><p>Body</p></Panel>);
    const h3 = screen.getByRole('heading', { level: 3 }).className;

    rerender(<Panel title="Usage" titleAs="h2"><p>Body</p></Panel>);

    expect(screen.getByRole('heading', { level: 2 }).className).not.toBe(h3);
  });
});
