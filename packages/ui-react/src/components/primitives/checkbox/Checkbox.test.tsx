import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Checkbox } from './Checkbox.tsx';

describe('Checkbox', () => {
  it('is named by its label alone, so its detail is not read twice', () => {
    render(
      <Checkbox
        checked={false}
        onCheckedChange={vi.fn()}
        label="Every project"
        detail="1,284 turns"
      />,
    );

    const everyProjectCheckbox = screen.getByRole('checkbox', { name: 'Every project' });

    expect(everyProjectCheckbox).not.toBeNull();
  });

  it('describes itself with the detail it draws', () => {
    render(
      <Checkbox
        checked={false}
        onCheckedChange={vi.fn()}
        label="Every project"
        detail="1,284 turns"
      />,
    );

    const box = screen.getByRole('checkbox');
    const detail = document.getElementById(box.getAttribute('aria-describedby') ?? '');

    expect(detail?.textContent).toBe('1,284 turns');
  });

  it('hands back the whole state, so mixed is somewhere it can return to', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <Checkbox
        checked="indeterminate"
        onCheckedChange={onCheckedChange}
        label="Every project"
      />,
    );

    await user.click(screen.getByRole('checkbox', { name: 'Every project' }));

    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});
