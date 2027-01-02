import { useCallback, useSyncExternalStore } from 'react';

const onServer = (): boolean => {
  return false;
};

// Whether the window matches, drawn again when that changes. A server has no window, and takes it that none does.
export const useMediaQuery = (media: string): boolean => {
  const subscribe = useCallback((onChange: () => void) => {
    const query = window.matchMedia(media);

    query.addEventListener('change', onChange);

    return () => {
      query.removeEventListener('change', onChange);
    };
  }, [media]);

  const matches = (): boolean => {
    return window.matchMedia(media).matches;
  };

  return useSyncExternalStore(subscribe, matches, onServer);
};
