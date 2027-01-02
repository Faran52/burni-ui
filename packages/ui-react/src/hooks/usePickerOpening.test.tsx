import {
  act,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { usePickerOpening } from './usePickerOpening.ts';

import type { FC } from 'react';

interface PickerProps {
  readonly modal?: boolean | undefined;
  readonly popupOpen?: boolean | undefined;
}

const Picker: FC<PickerProps> = ({ modal, popupOpen = false }) => {
  const {
    asWindow,
    windowOpen,
    closeWindow,
    opening,
    triggerProps,
  } = usePickerOpening({
    modal,
    popupOpen,
    popupButton: {},
    disabled: false,
    triggerLabel: 'Open calendar',
  });

  return (
    <>
      <button type="button" {...triggerProps}>Open</button>
      <button type="button" onClick={closeWindow}>Close</button>
      <output>
        {JSON.stringify([
          asWindow,
          windowOpen,
          opening,
        ])}
      </output>
    </>
  );
};

// The window the document is drawn in, which is the one a media query measures.
const page = document.defaultView ?? window;

const resizeTo = (width: number): void => {
  act(() => {
    Object.assign(page, { innerWidth: width });
    page.dispatchEvent(new Event('resize'));
  });
};

const trigger = (): HTMLElement => {
  return screen.getByRole('button', { name: 'Open calendar' });
};

const state = (): string | null => {
  return screen.getByRole('status').textContent;
};

beforeEach(() => {
  resizeTo(1000);
});

describe('usePickerOpening', () => {
  it('opens in a window where the page is narrow, up to 560 pixels', () => {
    render(<Picker />);

    const wide = state();

    resizeTo(561);

    const almost = state();

    resizeTo(560);

    const narrow = state();

    expect(wide).toBe('[false,false,0]');
    expect(almost).toBe('[false,false,0]');
    expect(narrow).toBe('[true,false,0]');
  });

  it('tells each opening of the window from the one before', () => {
    render(<Picker modal />);

    const popup = trigger().getAttribute('aria-haspopup');

    fireEvent.click(trigger());

    const first = state();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    const closed = state();

    fireEvent.click(trigger());

    const again = state();

    expect(popup).toBe('dialog');
    expect(first).toBe('[true,true,1]');
    expect(closed).toBe('[true,false,1]');
    expect(again).toBe('[true,true,2]');
  });

  it('stays the way it opened while the page turns narrow, and is a window the next time', () => {
    const { rerender } = render(<Picker />);

    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    rerender(<Picker popupOpen />);
    resizeTo(400);

    const turned = state();

    rerender(<Picker />);
    fireEvent.click(trigger());

    const next = state();

    expect(turned).toBe('[false,false,0]');
    expect(next).toBe('[true,true,1]');
  });
});
