import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { IconButton } from './IconButton.tsx';

describe('IconButton', () => {
  it('names itself, because the mark inside it says nothing to a keyboard', async () => {
    const onClick = vi.fn();

    render(<IconButton label="Hide projects" onClick={onClick}><span>x</span></IconButton>);
    await userEvent.click(screen.getByRole('button', { name: 'Hide projects' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('announces a state only when it is a toggle', () => {
    const { rerender } = render(<IconButton label="Navigator"><span>n</span></IconButton>);

    const buttonPressed = screen.getByRole('button').getAttribute('aria-pressed');

    expect(buttonPressed).toBeNull();

    rerender(<IconButton label="Navigator" pressed><span>n</span></IconButton>);

    const pressedAfter = screen.getByRole('button').getAttribute('aria-pressed');

    expect(pressedAfter).toBe('true');
  });

  it('describes itself with a tooltip, because the name has to reach a pointer too', async () => {
    const user = userEvent.setup();

    render(<IconButton label="Hide projects"><span>x</span></IconButton>);
    await user.hover(screen.getByRole('button', { name: 'Hide projects' }));

    const tip = await screen.findByRole('tooltip');

    expect(tip.textContent).toBe('Hide projects');

    const buttonDescribedby = screen.getByRole('button').getAttribute('aria-describedby');

    expect(buttonDescribedby).toBe(tip.id);
  });

  it('carries no title attribute, which is what the tooltip replaced', () => {
    render(<IconButton label="Hide projects"><span>x</span></IconButton>);

    const buttonTitle = screen.getByRole('button').getAttribute('title');

    expect(buttonTitle).toBeNull();
  });

  it('can be told the name is already beside it', async () => {
    const user = userEvent.setup();

    render(<IconButton label="Hide projects" hideTooltip><span>x</span></IconButton>);
    await user.hover(screen.getByRole('button', { name: 'Hide projects' }));

    const tooltip = screen.queryByRole('tooltip');

    expect(tooltip).toBeNull();
  });
});

describe('IconButton with an address', () => {
  it('is a link named by its label, with the same tooltip', async () => {
    const user = userEvent.setup();

    render(<IconButton label="Settings" href="/settings">S</IconButton>);
    await user.tab();

    const link = screen.getByRole('link', { name: 'Settings' });
    const tooltip = await screen.findByRole('tooltip');
    const address = link.getAttribute('href');

    expect(address).toBe('/settings');
    expect(document.activeElement).toBe(link);
    expect(tooltip.textContent).toBe('Settings');
  });
});
