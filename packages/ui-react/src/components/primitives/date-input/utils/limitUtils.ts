import type { DateValue } from '@internationalized/date';

export const isOutside = (date: DateValue | null, min?: DateValue, max?: DateValue): boolean => {
  if (date === null) {
    return false;
  }

  const early = min !== undefined && date.compare(min) < 0;
  const late = max !== undefined && date.compare(max) > 0;

  return early || late;
};
