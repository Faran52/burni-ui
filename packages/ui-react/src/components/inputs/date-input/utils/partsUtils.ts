import {
  type CalendarDateTime,
  type DateValue,
  parseDate,
  parseDateTime,
  parseTime,
  Time,
  toCalendarDate,
  toCalendarDateTime,
} from '@internationalized/date';
import { attempt } from 'es-toolkit';

// What the field types: a day, a day and a time, or a time on its own.
export type DateParts = 'day' | 'dayTime' | 'time';

export interface PartsRule {
  readonly inputType: 'date' | 'datetime-local' | 'time';
  readonly granularity: 'day' | 'minute';
  readonly write: (date: DateValue) => string;
}

const HOUR = 60;

const DAY = 1440;

export const LAST_MINUTE = DAY - 1;

// Where an empty time starts: the morning, and not midnight.
export const START = 540;

// The machine counts in dates, so a time on its own always stands on the same one.
export const TIME_DAY = parseDate('2000-01-01');

export const TIME_ONLY: Intl.DateTimeFormatOptions = {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
};

export const minutesOf = (date: DateValue): number => {
  const { hour, minute } = toCalendarDateTime(date);

  return hour * HOUR + minute;
};

export const atMinutes = (day: DateValue, minutes: number): CalendarDateTime => {
  const time = new Time(Math.floor(minutes / HOUR), minutes % HOUR);

  const date = toCalendarDate(day);

  return toCalendarDateTime(date, time);
};

export const RULES: Readonly<Record<DateParts, PartsRule>> = {
  day: {
    inputType: 'date',
    granularity: 'day',
    write: (date) => {
      const day = toCalendarDate(date);

      const written = day.toString();

      return written;
    },
  },
  dayTime: {
    inputType: 'datetime-local',
    granularity: 'minute',
    write: (date) => {
      return toCalendarDateTime(date)
        .toString()
        .slice(0, 'YYYY-MM-DDTHH:mm'.length);
    },
  },
  time: {
    inputType: 'time',
    granularity: 'minute',
    write: (date) => {
      return toCalendarDateTime(date)
        .toString()
        .slice('YYYY-MM-DDT'.length, 'YYYY-MM-DDTHH:mm'.length);
    },
  },
};

export const readTime = (text: string): CalendarDateTime => {
  const time = parseTime(text);

  return toCalendarDateTime(TIME_DAY, time);
};

// Zag 1.50 reads a pasted date only, and empties the time beside it.
export const readPasted = (text: string, parts: DateParts): CalendarDateTime | null => {
  const [, date] = attempt(() => {
    return parts === 'time' ? readTime(text) : parseDateTime(text);
  });

  return date;
};
