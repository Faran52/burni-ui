import { prefersReducedMotion } from '@burni-ui/design';
import { compact } from 'es-toolkit';

import { TOGGLE_CLOCK } from './animationUtils.ts';

import type { RefCallback } from 'react';

// A ref for the content of a panel: the panel eases to its height. One that was hidden just takes it.
export const easeHeight: RefCallback<HTMLElement> = (content: HTMLElement) => {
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
};
