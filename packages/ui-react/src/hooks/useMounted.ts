import { subscribeToNothing } from '@utils/storeUtils.ts';
import { useSyncExternalStore } from 'react';

const inBrowser = (): boolean => {
  return true;
};

const onServer = (): boolean => {
  return false;
};

// False on a server and while React takes over what it sent, which have to draw the same.
export const useMounted = (): boolean => {
  return useSyncExternalStore(subscribeToNothing, inBrowser, onServer);
};
