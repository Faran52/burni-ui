import {
  type FocusEvent,
  type RefCallback,
  useCallback,
  useRef,
} from 'react';

export interface FocusReturn {
  readonly ref: RefCallback<HTMLElement>;
  readonly onFocus: (event: FocusEvent<HTMLElement>) => void;
}

// When the element is removed with the focus inside, the focus goes back to what had it before.
export const useFocusReturn = (): FocusReturn => {
  const beforeRef = useRef<HTMLElement>(null);

  const ref = useCallback((root: HTMLElement) => {
    return () => {
      if (!root.contains(document.activeElement)) {
        return;
      }

      // After the commit, when a caller has had its turn to place the focus itself.
      queueMicrotask(() => {
        if (document.activeElement === document.body) {
          beforeRef.current?.focus({ preventScroll: true });
        }
      });
    };
  }, []);

  const onFocus = useCallback(({ currentTarget, relatedTarget }: FocusEvent<HTMLElement>) => {
    if (relatedTarget instanceof HTMLElement && !currentTarget.contains(relatedTarget)) {
      beforeRef.current = relatedTarget;
    }
  }, []);

  const focusReturn = {
    ref,
    onFocus,
  };

  return focusReturn;
};
