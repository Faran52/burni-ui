import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { CodeLine } from './CodeLine.tsx';

describe('CodeLine', () => {
  it('keeps the whitespace it was given, which is the whole point of preformatting it', () => {
    const { container } = render(<CodeLine text={'  first\n  second'} />);

    expect(container.querySelector('pre')?.textContent).toBe('  first\n  second');
  });

  it('colours only when told a language, since output is not code', () => {
    const { container, rerender } = render(<CodeLine text="if [ -n x ]; then echo; fi" />);

    expect(container.querySelector('[data-token]')).toBeNull();

    rerender(<CodeLine text="if [ -n x ]; then echo; fi" language="sh" />);

    expect(container.querySelector('[data-token="keyword"]')?.textContent).toBe('if');
  });

  it('copies exactly what it was given', async () => {
    const user = userEvent.setup();

    render(<CodeLine text={'pnpm add @linteljs/design\n'} />);
    await user.click(screen.getByRole('button', { name: 'Copy to clipboard' }));

    expect(await navigator.clipboard.readText()).toBe('pnpm add @linteljs/design\n');
  });
});
