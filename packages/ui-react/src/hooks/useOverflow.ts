import {
  type RefObject,
  useEffect,
  useState,
} from 'react';

// Handed a function made once, outside the component, or it watches afresh on every render.
export const useOverflow = (
  ref: RefObject<HTMLElement | null>,
  overflows: (element: HTMLElement) => boolean,
): boolean => {
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (element === null) {
      return undefined;
    }

    const measure = (): void => {
      setOverflowing(overflows(element));
    };

    const resize = new ResizeObserver(measure);
    // Text can grow past a bounded box without the box changing size.
    const mutation = new MutationObserver(measure);

    resize.observe(element);

    [...element.children]
      .forEach((child) => {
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
  }, [overflows, ref]);

  return overflowing;
};
