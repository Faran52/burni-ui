import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Slider } from './Slider.tsx';

// The thumb is `visibility: hidden` until the machine's ResizeObserver reports a size, so every
// query for it has to await.
describe('Slider', () => {
  it('is a slider named by its label, carrying the range it moves in', async () => {
    render(
      <Slider
        value={40}
        onValueChange={vi.fn()}
        label="Density"
        min={0}
        max={100}
      />,
    );

    const slider = await screen.findByRole('slider', { name: 'Density' });

    const sliderValuenow = slider.getAttribute('aria-valuenow');

    expect(sliderValuenow).toBe('40');

    const sliderValuemax = slider.getAttribute('aria-valuemax');

    expect(sliderValuemax).toBe('100');
  });

  it('moves by a step on an arrow', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Slider
        value={40}
        onValueChange={onValueChange}
        label="Density"
        step={5}
      />,
    );

    const densitySlider = await screen.findByRole('slider', { name: 'Density' });

    await user.click(densitySlider);
    await user.keyboard('{ArrowRight}');

    expect(onValueChange).toHaveBeenCalledWith(45);
  });

  it('prints a figure only when a caller says how to read it', () => {
    const { rerender } = render(
      <Slider
        value={62}
        onValueChange={vi.fn()}
        label="Density"
      />,
    );

    const valueText = screen.queryByText('62%');

    expect(valueText).toBeNull();

    rerender(
      <Slider
        value={62}
        onValueChange={vi.fn()}
        label="Density"
        formatValue={(v) => {
          return `${String(v)}%`;
        }}
      />,
    );

    const shownFigure = screen.getByText('62%');

    expect(shownFigure).not.toBeNull();
  });

  it('jumps ten steps on Page Up, or by the large step it was given', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const slider = (largeStep?: number) => {
      return (
        <Slider
          value={60}
          onValueChange={onValueChange}
          label="Density"
          step={2}
          largeStep={largeStep}
        />
      );
    };

    const { rerender } = render(slider());

    await user.tab();
    await user.keyboard('{PageUp}');

    expect(onValueChange).toHaveBeenLastCalledWith(80);

    rerender(slider(30));
    await user.keyboard('{PageUp}');

    expect(onValueChange).toHaveBeenLastCalledWith(90);
  });

  it('reports one figure per move, and commits the one it lands on', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();

    render(
      <Slider
        value={40}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
        label="Density"
      />,
    );

    await user.tab();
    await user.keyboard('{ArrowRight}');

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(41);
    expect(onValueCommit).toHaveBeenCalledOnce();
  });
});
