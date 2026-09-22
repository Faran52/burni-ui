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

    expect(screen.getByRole('heading', { name: 'Usage' })).not.toBeNull();
  });

  it('leaves no empty heading behind when it has no title', () => {
    render(<Panel><p>Body</p></Panel>);

    expect(screen.queryByRole('heading')).toBeNull();
  });
});
