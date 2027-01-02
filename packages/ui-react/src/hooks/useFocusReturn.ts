import { type FocusEvent, useState } from 'react';

export interface FocusReturn {
  readonly ref: (root: HTMLElement) => () => void;
  readonly onFocus: (event: FocusEvent<HTMLElement>) => void;
}

const createFocusReturn = (): FocusReturn => {
  let before: HTMLElement | undefined;

  const focusReturn: FocusReturn = {
    ref: (root) => {
      return () => {
        if (!root.contains(document.activeElement)) {
          return;
        }

        // After the commit, when a caller has had its turn to place the focus itself.
        queueMicrotask(() => {
          if (document.activeElement === document.body) {
            before?.focus({ preventScroll: true });
          }
        });
      };
    },
    onFocus: ({ currentTarget, relatedTarget }) => {
      if (relatedTarget instanceof HTMLElement && !currentTarget.contains(relatedTarget)) {
        before = relatedTarget;
      }
    },
  };

  return focusReturn;
};

// When the element is removed with the focus inside, the focus goes back to what had it before.
export const useFocusReturn = (): FocusReturn => {
  const [focusReturn] = useState(createFocusReturn);

  return focusReturn;
};
