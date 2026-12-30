import { type DateValue, toCalendarDate } from '@internationalized/date';

// A limit without a time is the whole of its day.
const compareTo = (date: DateValue, limit: DateValue): number => {
  return 'hour' in limit ? date.compare(limit) : toCalendarDate(date).compare(limit);
};

export const isOutside = (date: DateValue | null, min?: DateValue, max?: DateValue): boolean => {
  if (date === null) {
    return false;
  }

  const early = min !== undefined && compareTo(date, min) < 0;
  const late = max !== undefined && compareTo(date, max) > 0;

  return early || late;
};
