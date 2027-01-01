import {
  useCallback,
  useInsertionEffect,
  useRef,
} from 'react';

export type FocusTarget = () => HTMLElement | null;

// What had the focus before the layer took it. The trap looks a frame late, when a control inside may have it.
export const useOpener = (open: boolean, layerId: string): FocusTarget => {
  const openerRef = useRef<HTMLElement | null>(null);

  // Ahead of the layout effects, where React answers an `autoFocus` in the layer.
  useInsertionEffect(() => {
    if (!open) {
      return undefined;
    }

    const controller = new AbortController();

    openerRef.current = document.querySelector<HTMLElement>(':focus');

    // A menu that opened the layer still has to hand the focus to its button.
    document.addEventListener('focusin', ({ target }) => {
      if (!(target instanceof HTMLElement)) {
        return;
      }

      if (target.closest(`#${CSS.escape(layerId)}`) === null) {
        openerRef.current = target;
      }
      else {
        controller.abort();
      }
    }, { signal: controller.signal });

    return () => {
      controller.abort();
    };
  }, [open, layerId]);

  return useCallback(() => {
    return openerRef.current;
  }, []);
};
