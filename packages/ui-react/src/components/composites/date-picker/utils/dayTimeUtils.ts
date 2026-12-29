import {
  type DateValue,
  isSameDay,
  toCalendarDate,
} from '@internationalized/date';
import {
  atMinutes,
  minutesOf,
  START,
} from '@primitives/date-input/utils/partsUtils.ts';
import { clamp } from 'es-toolkit';

import { type ClockLimits, WHOLE_DAY } from '../../time-picker/utils/columnUtils.ts';

// A limit with a time cuts into its own day, and one without takes in the whole of it.
export const limitsOn = (day: DateValue, min?: DateValue, max?: DateValue): ClockLimits => {
  const starts = min !== undefined && 'hour' in min && isSameDay(day, min);
  const ends = max !== undefined && 'hour' in max && isSameDay(day, max);

  const limits: ClockLimits = {
    from: starts ? minutesOf(min) : WHOLE_DAY.from,
    to: ends ? minutesOf(max) : WHOLE_DAY.to,
  };

  return limits;
};

// The day that was picked, at the time there already was.
export const onDay = (day: DateValue, date: DateValue | null, min?: DateValue, max?: DateValue): DateValue => {
  const { from, to } = limitsOn(day, min, max);
  const minutes = date === null ? START : minutesOf(date);

  const allowed = clamp(minutes, from, to);

  return atMinutes(day, allowed);
};

export const dayInside = (date: DateValue, min?: DateValue, max?: DateValue): DateValue => {
  const day = toCalendarDate(date);
  const earliest = min ? toCalendarDate(min) : day;
  const started = day.compare(earliest) < 0 ? earliest : day;
  const latest = max ? toCalendarDate(max) : started;

  return started.compare(latest) > 0 ? latest : started;
};
