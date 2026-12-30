import { noop } from 'es-toolkit';
import { useSyncExternalStore } from 'react';

const subscribe = (): (() => void) => {
  return noop;
};

const inBrowser = (): boolean => {
  return true;
};

const onServer = (): boolean => {
  return false;
};

// False on a server and while React takes over what it sent, which have to draw the same.
export const useMounted = (): boolean => {
  return useSyncExternalStore(subscribe, inBrowser, onServer);
};
