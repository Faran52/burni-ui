import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Material } from '../../layout/material/Material.tsx';

import { ToggleGroup } from './ToggleGroup.tsx';

const ITEMS = [
  {
    value: 'bold',
    label: 'Bold',
  },
  {
    value: 'italic',
    label: 'Italic',
  },
  {
    value: 'underline',
    label: 'Underline',
    disabled: true,
  },
];

describe('ToggleGroup', () => {
  it('is one of N by default, so its items are radios', () => {
    const value = ['bold'];

    render(
      <ToggleGroup
        items={ITEMS}
        value={value}
        onValueChange={vi.fn()}
        label="Emphasis"
      />,
    );

    const boldRadioChecked = screen.getByRole('radio', { name: 'Bold' }).getAttribute('aria-checked');

    expect(boldRadioChecked).toBe('true');
  });

  it('is a set of independent toggles while multiple, so its items are pressed', () => {
    const value = ['bold', 'italic'];

    render(
      <ToggleGroup
        items={ITEMS}
        value={value}
        onValueChange={vi.fn()}
        label="Emphasis"
        multiple
      />,
    );

    const italicButtonPressed = screen.getByRole('button', { name: 'Italic' }).getAttribute('aria-pressed');

    expect(italicButtonPressed).toBe('true');
  });

  it('hands back the whole set, not the item that moved', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const value = ['bold'];

    render(
      <ToggleGroup
        items={ITEMS}
        value={value}
        onValueChange={onValueChange}
        label="Emphasis"
        multiple
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Italic' }));

    expect(onValueChange).toHaveBeenCalledWith(['bold', 'italic']);
  });

  it('moves focus with an arrow rather than a tab per item', async () => {
    const user = userEvent.setup();

    render(
      <ToggleGroup
        items={ITEMS}
        value={[]}
        onValueChange={vi.fn()}
        label="Emphasis"
      />,
    );

    await user.tab();
    await user.keyboard('{ArrowRight}');

    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Italic' }));
  });

  it('will not move an item its caller disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <ToggleGroup
        items={ITEMS}
        value={[]}
        onValueChange={onValueChange}
        label="Emphasis"
      />,
    );

    await user.click(screen.getByRole('radio', { name: 'Underline' }));

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('is named as a group, and describes itself with the hint it draws', () => {
    render(
      <ToggleGroup
        items={ITEMS}
        value={[]}
        onValueChange={vi.fn()}
        label="Emphasis"
        hint="Applies to the selection."
      />,
    );

    const group = screen.getByRole('radiogroup', { name: 'Emphasis' });
    const hint = document.getElementById(group.getAttribute('aria-describedby') ?? '');

    expect(hint?.textContent).toBe('Applies to the selection.');
  });

  it('posts every value in the set under one name', () => {
    const value = ['bold', 'italic'];

    render(
      <form data-testid="form">
        <ToggleGroup
          items={ITEMS}
          value={value}
          onValueChange={vi.fn()}
          label="Style"
          name="style"
          multiple
        />
      </form>,
    );

    const form = screen.getByTestId('form');

    expect([...new FormData(form as HTMLFormElement).entries()]).toEqual([
      ['style', 'bold'],
      ['style', 'italic'],
    ]);
  });

  it('draws its pressed item differently in the flat tier', () => {
    const value = ['bold'];
    const group = (
      <ToggleGroup
        items={ITEMS}
        value={value}
        onValueChange={vi.fn()}
        label="Emphasis"
      />
    );
    const { rerender } = render(group);
    const chrome = screen.getByRole('radio', { name: 'Bold' }).className;

    rerender(<Material tier="flat">{group}</Material>);

    expect(screen.getByRole('radio', { name: 'Bold' }).className).not.toBe(chrome);
  });

  it('is no tab stop when every item is disabled', () => {
    const barred = [{
      value: 'one',
      label: 'One',
      disabled: true,
    }];

    render(
      <ToggleGroup
        items={barred}
        value={[]}
        onValueChange={vi.fn()}
        label="Only"
      />,
    );

    const stop = screen.getByRole('radiogroup', { name: 'Only' }).getAttribute('tabindex');

    expect(stop).toBeNull();
  });
});
