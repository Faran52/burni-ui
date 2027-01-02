import { Button } from '@components/general/button/Button.tsx';
import { IconButton } from '@components/general/icon-button/IconButton.tsx';
import { Card } from '@components/layout/card/Card.tsx';
import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import type { ReactNode } from 'react';

interface Seen {
  focused: Element | null;
}

const seen: Seen = { focused: null };

const look = (): void => {
  seen.focused = document.activeElement;
};

// Safari sends the click alone: `user.click` would give the focus first, as the other browsers do.
const pressInSafari = (ui: ReactNode): HTMLElement => {
  render(ui);

  const control = screen.getByRole('button', { name: 'Open' });

  fireEvent.click(control, { detail: 1 });

  return control;
};

describe('focusPressed', () => {
  it.each([
    ['a button', <Button key="button" onClick={look}>Open</Button>],
    [
      'an icon button',
      (
        <IconButton
          key="icon"
          label="Open"
          onClick={look}
        >
          <i />
        </IconButton>
      ),
    ],
    ['a card', <Card key="card" onClick={look}>Open</Card>],
  ])('gives the focus to %s ahead of its own answer', (_, ui) => {
    const control = pressInSafari(ui);

    expect(seen.focused).toBe(control);
  });

  it('takes the focus from what holds the button', () => {
    render(
      <section aria-label="Panel" tabIndex={-1}>
        <Button>Open</Button>
      </section>,
    );

    screen
      .getByRole('region')
      .focus();

    const control = screen.getByRole('button');

    fireEvent.click(control, { detail: 1 });

    expect(document.activeElement).toBe(control);
  });

  it('leaves the focus in an editor that kept it', () => {
    render(
      <>
        <input aria-label="Words" />
        <Button>Bold</Button>
      </>,
    );

    const field = screen.getByRole('textbox');

    field.focus();
    fireEvent.click(screen.getByRole('button'), { detail: 1 });

    expect(document.activeElement).toBe(field);
  });

  it('leaves the focus alone when a script presses the button', () => {
    render(<Button>Open</Button>);

    screen
      .getByRole('button')
      .click();

    expect(document.activeElement).toBe(document.body);
  });

  it('gives the focus without scrolling the page to the button', () => {
    render(<Button>Open</Button>);

    const control = screen.getByRole('button');
    const focus = vi.spyOn(control, 'focus');

    fireEvent.click(control, { detail: 1 });

    expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
  });

  it('still lets the button answer where nothing can hold the focus', () => {
    const onClick = vi.fn();

    render(<Button onClick={onClick}>Open</Button>);

    const none = vi.spyOn(document, 'activeElement', 'get').mockReturnValue(null);

    fireEvent.click(screen.getByRole('button'), { detail: 1 });
    none.mockRestore();

    expect(onClick).toHaveBeenCalledOnce();
  });
});
