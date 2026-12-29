import {
  type RefCallback,
  useCallback,
  useRef,
} from 'react';

// For the one mark in the current item: it sets out from where the last one was, mid-flight or not.
export const useTravel = (): RefCallback<HTMLElement> => {
  const leftRef = useRef<DOMRect>(null);

  return useCallback((mark: HTMLElement) => {
    const { style } = mark;
    const from = leftRef.current;

    if (from !== null) {
      style.transition = 'none';
      style.translate = 'none';
      style.scale = 'none';

      const to = mark.getBoundingClientRect();

      style.translate = `${String(from.x - to.x)}px ${String(from.y - to.y)}px`;
      style.scale = `${String(from.width / to.width)} ${String(from.height / to.height)}`;
      // Read, so the transition has a place to start from.
      mark.getBoundingClientRect();
      style.transition = '';
      style.translate = '';
      style.scale = '';
    }

    return () => {
      leftRef.current = mark.getBoundingClientRect();

      // A mark that comes back later, on a page that may have scrolled, does not set out from here.
      queueMicrotask(() => {
        leftRef.current = null;
      });
    };
  }, []);
};
