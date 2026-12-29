import type { KeyboardEvent } from 'react';

export interface PopupExit {
  // Selects what Tab stops at inside the popup.
  readonly stops: string;
  readonly trigger: HTMLElement | null;
  readonly onLeave: () => void;
}

// A popup is drawn at the end of the page, so Tab would leave from there and not from its trigger.
export const leaveByTab = (event: KeyboardEvent<HTMLElement>, {
  stops: selector,
  trigger,
  onLeave,
}: PopupExit): void => {
  const stops = Array.from(event.currentTarget.querySelectorAll(selector));
  const { activeElement } = event.currentTarget.ownerDocument;
  const index = stops
    .findIndex((stop) => {
      return stop.contains(activeElement);
    });
  const edge = event.shiftKey ? 0 : stops.length - 1;

  if (event.key === 'Tab' && index === edge) {
    if (event.shiftKey) {
      event.preventDefault();
    }

    trigger?.focus();
    onLeave();
  }
};
