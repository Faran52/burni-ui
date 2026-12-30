import {
  type RefObject,
  useEffect,
  useState,
} from 'react';

const TABBABLE = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled)',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  'summary',
  '[contenteditable="true"]',
  '[tabindex]',
]
  .map((selector) => {
    return `${selector}:not([tabindex^="-"])`;
  })
  .join(',');

// Content nobody can tab to leaves its wrapper to take the focus.
export const useTabStop = (ref: RefObject<HTMLElement | null>): 0 | undefined => {
  const [needed, setNeeded] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (element === null) {
      return undefined;
    }

    const look = (): void => {
      setNeeded(element.querySelector(TABBABLE) === null);
    };

    const mutation = new MutationObserver(look);

    look();

    mutation.observe(element, {
      childList: true,
      subtree: true,
      attributeFilter: [
        'href',
        'disabled',
        'tabindex',
        'contenteditable',
      ],
    });

    return () => {
      mutation.disconnect();
    };
  }, [ref]);

  return needed ? 0 : undefined;
};
