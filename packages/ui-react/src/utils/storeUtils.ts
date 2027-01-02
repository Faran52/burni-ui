import { noop } from 'es-toolkit';

// For a store that never changes. React takes back a function that stops listening from every one.
export const subscribeToNothing = (): (() => void) => {
  return noop;
};
