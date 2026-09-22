import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { ProgressCircular } from './ProgressCircular.tsx';

describe('ProgressCircular', () => {
  it('reports how far it has got, under the name it was given', () => {
    render(
      <ProgressCircular
        value={25}
        label="Uploading"
      />,
    );

    const gauge = screen.getByRole('progressbar', { name: 'Uploading' });

    expect(gauge.getAttribute('aria-valuenow')).toBe('25');
  });

  it('carries no value at all while it is indeterminate', () => {
    render(
      <ProgressCircular
        value={null}
        label="Uploading"
      />,
    );

    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBeNull();
  });

  it('prints a figure in the middle only when a caller asks for one', () => {
    const { rerender } = render(
      <ProgressCircular
        value={25}
        label="Uploading"
      />,
    );

    expect(screen.queryByText('25%')).toBeNull();

    rerender(
      <ProgressCircular
        value={25}
        label="Uploading"
        showValue
      />,
    );

    expect(screen.getByText('25%')).not.toBeNull();
  });
});
