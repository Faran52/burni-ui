import { useMediaQuery } from './useMediaQuery.ts';

// Where the styles of DatePicker put the time under the month.
export const useNarrowWindow = (): boolean => {
  return useMediaQuery('(max-width: 560px)');
};
