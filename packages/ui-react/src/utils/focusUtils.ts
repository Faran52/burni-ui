import type { MouseEvent } from 'react';

// Safari leaves a pressed button without the focus, and a layer then has nothing to give it back to.
export const focusPressed = ({ currentTarget, detail }: MouseEvent<HTMLElement>): void => {
  const { activeElement } = document;

  if (detail > 0 && activeElement !== currentTarget && activeElement?.contains(currentTarget) === true) {
    currentTarget.focus({ preventScroll: true });
  }
};
