import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Disclosure } from './Disclosure.tsx';

describe('Disclosure', () => {
  it('draws its panel closed without anything having run', () => {
    render(<Disclosure summary="What it reads">Body</Disclosure>);

    expect(screen.getByRole('button', { name: /What it reads/ }).getAttribute('aria-expanded'))
      .toBe('false');
  });

  it('opens on a press and says so', async () => {
    const user = userEvent.setup();

    render(<Disclosure summary="What it reads">Body</Disclosure>);
    await user.click(screen.getByRole('button', { name: /What it reads/ }));

    expect(screen.getByRole('button', { name: /What it reads/ }).getAttribute('aria-expanded'))
      .toBe('true');
  });

  it('starts open when a caller says a failure should not need finding', () => {
    render(<Disclosure summary="Why it failed" defaultOpen>Body</Disclosure>);

    expect(screen.getByRole('button', { name: /Why it failed/ }).getAttribute('aria-expanded'))
      .toBe('true');
  });

  it('hands the change to the caller that owns the state', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <Disclosure
        summary="Open me"
        open={false}
        onOpenChange={onOpenChange}
      >
        Body
      </Disclosure>,
    );
    await user.click(screen.getByRole('button', { name: /Open me/ }));

    expect(onOpenChange).toHaveBeenCalledWith(true);
  });
});
