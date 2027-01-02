import { useMediaQuery } from './useMediaQuery.ts';

export const useReducedMotion = (): boolean => {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
};
