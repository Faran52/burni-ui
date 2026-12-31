import { useOverflow } from './useOverflow.ts';

import type { RefObject } from 'react';

const overflows = (element: HTMLElement): boolean => {
  return element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight;
};

// Safari leaves a scroller out of the tab order, so one that overflows has to take focus itself.
export const useScrollTabIndex = (ref: RefObject<HTMLElement | null>): 0 | undefined => {
  return useOverflow(ref, overflows) ? 0 : undefined;
};
