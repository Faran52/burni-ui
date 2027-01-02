import { prefersReducedMotion } from '@burni-ui/design';
import { TOGGLE_CLOCK } from '@utils/animationUtils.ts';
import { compact } from 'es-toolkit';
import { type RefCallback, useCallback } from 'react';

// On the content of a panel: the panel eases to its height. One that was hidden just takes it.
export const useEasedHeight = (): RefCallback<HTMLElement> => {
  return useCallback((content: HTMLElement) => {
    let settled = 0;

    const resize = new ResizeObserver(() => {
      const { offsetHeight: next } = content;

      compact([content.parentElement])
        .forEach((panel) => {
          const { offsetHeight: now } = panel;
          const from = now === next ? settled : now;

          if (settled > 0 && next > 0 && !prefersReducedMotion()) {
            panel.animate({ height: [`${String(from)}px`, `${String(next)}px`] }, TOGGLE_CLOCK);
          }
        });

      settled = next;
    });

    resize.observe(content);

    return () => {
      resize.disconnect();
    };
  }, []);
};
