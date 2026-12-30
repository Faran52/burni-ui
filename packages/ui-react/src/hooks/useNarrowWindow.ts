import { useSyncExternalStore } from 'react';

// Where the styles of DatePicker put the time under the month.
const NARROW = '(max-width: 560px)';

const subscribe = (onChange: () => void): (() => void) => {
  const query = window.matchMedia(NARROW);

  query.addEventListener('change', onChange);

  return () => {
    query.removeEventListener('change', onChange);
  };
};

const isNarrow = (): boolean => {
  return window.matchMedia(NARROW).matches;
};

const onServer = (): boolean => {
  return false;
};

export const useNarrowWindow = (): boolean => {
  return useSyncExternalStore(subscribe, isNarrow, onServer);
};
