import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { ProgressLinear } from './ProgressLinear.tsx';

describe('ProgressLinear', () => {
  it('reports how far it has got, under the name it was given', () => {
    render(
      <ProgressLinear
        value={40}
        label="Indexing sessions"
      />,
    );

    const bar = screen.getByRole('progressbar', { name: 'Indexing sessions' });

    const barValuenow = bar.getAttribute('aria-valuenow');

    expect(barValuenow).toBe('40');

    const barValuemax = bar.getAttribute('aria-valuemax');

    expect(barValuemax).toBe('100');
  });

  it('carries no value at all while it is indeterminate', () => {
    render(
      <ProgressLinear
        value={null}
        label="Indexing sessions"
      />,
    );

    const progressbarValuenow = screen.getByRole('progressbar').getAttribute('aria-valuenow');

    expect(progressbarValuenow).toBeNull();
  });

  it('prints a figure only when a caller asks for one', () => {
    const { rerender } = render(
      <ProgressLinear
        value={40}
        label="Indexing sessions"
      />,
    );

    const valueText = screen.queryByText('40%');

    expect(valueText).toBeNull();

    rerender(
      <ProgressLinear
        value={40}
        label="Indexing sessions"
        showValue
      />,
    );

    const nextValueText = screen.getByText('40%');

    expect(nextValueText).not.toBeNull();
  });

  it('counts against the range it was given, not against a hundred', () => {
    render(
      <ProgressLinear
        value={3}
        max={4}
        label="Steps done"
        showValue
      />,
    );

    const valueText = screen.getByText('75%');

    expect(valueText).not.toBeNull();
  });

  it('points at no label when it was given none, and still prints its figure', () => {
    render(<ProgressLinear value={25} showValue />);

    const bar = screen.getByRole('progressbar');
    const figure = screen.getByText('25%');
    const isLabelled = bar.hasAttribute('aria-labelledby');

    expect(isLabelled).toBe(false);
    expect(figure).not.toBeNull();
  });
});
