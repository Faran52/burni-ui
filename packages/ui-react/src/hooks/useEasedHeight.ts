import { prefersReducedMotion } from '@burni-ui/design';
import { motionCss, toggle as TOGGLE } from '@burni-ui/tokens';
import { compact } from 'es-toolkit';
import { type RefCallback, useCallback } from 'react';

const MS_PER_SECOND = 1000;
const CLOCK: KeyframeAnimationOptions = {
  duration: TOGGLE.duration * MS_PER_SECOND,
  easing: motionCss['motion-pop-ease'],
};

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
            panel.animate({ height: [`${String(from)}px`, `${String(next)}px`] }, CLOCK);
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
