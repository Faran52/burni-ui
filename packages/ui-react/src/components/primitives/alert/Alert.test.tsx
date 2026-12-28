import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Alert } from './Alert.tsx';

describe('Alert', () => {
  it('marks the tone in shape as well as colour, and leaves neutral unmarked', () => {
    const { rerender } = render(<Alert tone="warn">read only</Alert>);

    const svgElement = screen.getByText(/read only/u).querySelector('svg');

    expect(svgElement).not.toBeNull();

    rerender(<Alert tone="neutral">read only</Alert>);

    const nextSvgElement = screen.getByText(/read only/u).querySelector('svg');

    expect(nextSvgElement).toBeNull();
  });

  it('reads as an error when nothing says otherwise', () => {
    render(<Alert>disk full</Alert>);

    const diskFullTextTone = screen.getByText(/disk full/u).getAttribute('data-tone');

    expect(diskFullTextTone).toBe('error');
  });
});
