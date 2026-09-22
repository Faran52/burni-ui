import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { AspectRatio } from './AspectRatio.tsx';

describe('AspectRatio', () => {
  it('is a box around its child, announcing nothing of its own', () => {
    render(
      <AspectRatio ratio={1}>
        <img src="/thumb.png" alt="A session transcript" />
      </AspectRatio>,
    );

    const frame = screen.getByRole('img', { name: 'A session transcript' }).parentElement;

    expect(frame?.getAttribute('role')).toBeNull();
  });
});
