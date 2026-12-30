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

    const gaugeValuenow = gauge.getAttribute('aria-valuenow');

    expect(gaugeValuenow).toBe('25');
  });

  it('carries no value at all while it is indeterminate', () => {
    render(
      <ProgressCircular
        value={null}
        label="Uploading"
      />,
    );

    const progressbarValuenow = screen.getByRole('progressbar').getAttribute('aria-valuenow');

    expect(progressbarValuenow).toBeNull();
  });

  it('prints a figure in the middle only when a caller asks for one', () => {
    const { rerender } = render(
      <ProgressCircular
        value={25}
        label="Uploading"
      />,
    );

    const valueText = screen.queryByText('25%');

    expect(valueText).toBeNull();

    rerender(
      <ProgressCircular
        value={25}
        label="Uploading"
        showValue
      />,
    );

    const shownFigure = screen.getByText('25%');

    expect(shownFigure).not.toBeNull();
  });

  it('points at no label when it was given none, and still prints its figure', () => {
    render(<ProgressCircular value={25} showValue />);

    const bar = screen.getByRole('progressbar');
    const figure = screen.getByText('25%');
    const isLabelled = bar.hasAttribute('aria-labelledby');

    expect(isLabelled).toBe(false);
    expect(figure).not.toBeNull();
  });

  it('prints no figure while there is none', () => {
    const { container } = render(
      <ProgressCircular
        value={null}
        label="Uploading"
        showValue
      />,
    );

    expect(container.textContent).toBe('Uploading');
  });
});
