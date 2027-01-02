import { type RefCallback, useState } from 'react';

const startTravel = (): RefCallback<HTMLElement> => {
  let left: DOMRect | null = null;

  return (mark: HTMLElement) => {
    const { style } = mark;
    const from = left;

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
      left = mark.getBoundingClientRect();

      // A mark that comes back later, on a page that may have scrolled, does not set out from here.
      queueMicrotask(() => {
        left = null;
      });
    };
  };
};

// For the one mark in the current item: it sets out from where the last one was, mid-flight or not.
export const useTravel = (): RefCallback<HTMLElement> => {
  const [travel] = useState(startTravel);

  return travel;
};
