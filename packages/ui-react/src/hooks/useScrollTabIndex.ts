import { useEffect, useState } from 'react';

import type { RefObject } from 'react';

// Safari leaves a scroller out of the tab order, so one that overflows has to take focus itself.
export const useScrollTabIndex = (ref: RefObject<HTMLElement | null>): 0 | undefined => {
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (element === null) {
      return undefined;
    }

    const measure = (): void => {
      setOverflowing(element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight);
    };
    const resize = new ResizeObserver(measure);
    // Text can grow past a bounded box without the box changing size.
    const mutation = new MutationObserver(measure);

    resize.observe(element);
    [...element.children].forEach((child) => {
      resize.observe(child);
    });
    mutation.observe(element, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      resize.disconnect();
      mutation.disconnect();
    };
  }, [ref]);

  return overflowing ? 0 : undefined;
};
