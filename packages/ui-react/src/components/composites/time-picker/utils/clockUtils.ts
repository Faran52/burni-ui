import { DateFormatter } from '@internationalized/date';
import {
  atMinutes,
  LAST_MINUTE,
  TIME_DAY,
  TIME_ONLY,
} from '@primitives/date-input/utils/partsUtils.ts';
import { clamp, range } from 'es-toolkit';

// What the dial sets.
export type ClockUnit = 'hour' | 'minute';

export type ClockPart = ClockUnit | 'half';

// In minutes since midnight.
export interface ClockLimits {
  readonly from: number;
  readonly to: number;
}

// A time as its locale writes it.
export interface ClockWords {
  readonly hour: string;
  readonly minute: string;
  readonly separator: string;
  // Undefined on a 24-hour clock.
  readonly period: string | undefined;
  readonly periodFirst: boolean;
}

// Where the hand points: in degrees from the top, and whether to the inner ring.
export interface ClockPlace {
  readonly angle: number;
  readonly inner: boolean;
}

export interface ClockMark extends ClockPlace {
  readonly label: string;
  readonly barred: boolean;
}

export interface PlaceOptions {
  readonly at: number;
  readonly halved: boolean;
  readonly step: number;
}

export interface MarksOptions {
  readonly locale: string;
  readonly at: number;
  readonly halved: boolean;
  readonly limits: ClockLimits;
}

interface Unit {
  // How many places it has, and how many minutes each of them covers.
  readonly count: number;
  readonly size: number;
}

const HOUR = 60;
const DAY = LAST_MINUTE + 1;
const DIAL_HOURS = 12;
const HOUR_ANGLE = 30;
const MINUTE_ANGLE = 6;
const MARK_MINUTES = 5;
const TWO_DIGITS: Intl.DateTimeFormatOptions = {
  ...TIME_ONLY,
  hour: '2-digit',
};

const HALF = DAY / 2;

export const WHOLE_DAY: ClockLimits = {
  from: 0,
  to: LAST_MINUTE,
};

const UNITS: Readonly<Record<ClockPart, Unit>> = {
  half: {
    count: 2,
    size: HALF,
  },
  hour: {
    count: DAY / HOUR,
    size: HOUR,
  },
  minute: {
    count: HOUR,
    size: 1,
  },
};

const partsAt = (locale: string, minutes: number, options = TIME_ONLY): Intl.DateTimeFormatPart[] => {
  const date = atMinutes(TIME_DAY, minutes).toDate('UTC');

  return new DateFormatter(locale, options).formatToParts(date);
};

export const writtenAt = (locale: string, minutes: number): string => {
  return partsAt(locale, minutes)
    .map(({ value }) => {
      return value;
    })
    .join('');
};

const partOf = (parts: readonly Intl.DateTimeFormatPart[], kind: Intl.DateTimeFormatPartTypes): string => {
  return parts
    .filter(({ type }) => {
      return type === kind;
    })
    .map(({ value }) => {
      return value;
    })
    .join('');
};

export const wordsAt = (locale: string, minutes: number): ClockWords => {
  const parts = partsAt(locale, minutes);
  const kinds = parts
    .map(({ type }) => {
      return type;
    });
  const hourAt = kinds.indexOf('hour');
  const between = parts.slice(hourAt + 1, kinds.indexOf('minute'));

  const words: ClockWords = {
    hour: partOf(parts, 'hour'),
    minute: partOf(parts, 'minute'),
    separator: partOf(between, 'literal').trim(),
    period: partOf(parts, 'dayPeriod') || undefined,
    periodFirst: kinds.indexOf('dayPeriod') < hourAt,
  };

  return words;
};

export const spokenAt = (locale: string, unit: ClockUnit, minutes: number): string => {
  if (unit === 'minute') {
    const spoken = new Intl.NumberFormat(locale, {
      style: 'unit',
      unit: 'minute',
      unitDisplay: 'long',
    });

    return spoken.format(minutes % HOUR);
  }

  const date = atMinutes(TIME_DAY, minutes).toDate('UTC');
  const spoken = new DateFormatter(locale, {
    hour: 'numeric',
    timeZone: 'UTC',
  });

  return spoken.format(date);
};

export const countAt = (unit: ClockPart, minutes: number): number => {
  const { count, size } = UNITS[unit];

  return Math.floor(minutes / size) % count;
};

// The same time with one of its parts changed.
export const withCount = (unit: ClockPart, at: number, count: number): number => {
  const { size } = UNITS[unit];

  return at + (count - countAt(unit, at)) * size;
};

export const isBarred = (unit: ClockPart, minutes: number, { from, to }: ClockLimits): boolean => {
  const { size } = UNITS[unit];
  const begins = minutes - minutes % size;

  return begins + size - 1 < from || begins > to;
};

export const placeOf = (unit: ClockUnit, at: number, halved: boolean): ClockPlace => {
  const count = countAt(unit, at);

  const place: ClockPlace = {
    angle: unit === 'hour' ? count % DIAL_HOURS * HOUR_ANGLE : count * MINUTE_ANGLE,
    inner: unit === 'hour' && !halved && (count === 0 || count > DIAL_HOURS),
  };

  return place;
};

// The time nearest to where the hand is held.
export const timeAt = (unit: ClockUnit, { angle, inner }: ClockPlace, {
  at,
  halved,
  step,
}: PlaceOptions): number => {
  if (unit === 'minute') {
    const near = Math.round(angle / MINUTE_ANGLE / step) * step;

    return withCount(unit, at, near < HOUR ? near : 0);
  }

  const near = Math.round(angle / HOUR_ANGLE) % DIAL_HOURS;

  if (halved) {
    const morning = at < HALF;

    return withCount(unit, at, morning ? near : near + DIAL_HOURS);
  }

  // 12 is at the top of the outer ring, and midnight at the top of the inner one.
  const outerHour = near || DIAL_HOURS;
  const innerHour = near && near + DIAL_HOURS;

  return withCount(unit, at, inner ? innerHour : outerHour);
};

// Round the whole clock and on, or as far as the limits let it.
export const stepped = (unit: ClockUnit, at: number, by: number, limits: ClockLimits): number => {
  const { count, size } = UNITS[unit];
  const first = withCount(unit, at, 0);
  const lowest = Math.max(0, Math.floor((limits.from - first) / size));
  const highest = Math.min(count - 1, Math.floor((limits.to - first) / size));
  const whole = highest - lowest === count - 1;
  const next = countAt(unit, at) + by;

  return withCount(unit, at, whole && Number.isFinite(by) ? (next + count) % count : clamp(next, lowest, highest));
};

export const marksOf = (unit: ClockUnit, {
  locale,
  at,
  halved,
  limits,
}: MarksOptions): readonly ClockMark[] => {
  const morning = range(0, DIAL_HOURS);
  const afternoon = range(DIAL_HOURS, DAY / HOUR);
  const half = at < HALF ? morning : afternoon;
  const hours = halved ? half : [...morning, ...afternoon];
  const counts = unit === 'hour' ? hours : range(0, HOUR, MARK_MINUTES);

  return counts
    .map((count) => {
      const minutes = withCount(unit, at, count);
      const place = placeOf(unit, minutes, halved);
      const written = partsAt(locale, minutes, place.inner ? TWO_DIGITS : TIME_ONLY);

      const mark: ClockMark = {
        ...place,
        label: partOf(written, unit),
        barred: isBarred(unit, minutes, limits),
      };

      return mark;
    });
};
