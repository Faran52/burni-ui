import {
  atMinutes,
  LAST_MINUTE,
  TIME_DAY,
} from '@primitives/date-input/utils/partsUtils.ts';
import { clamp, range } from 'es-toolkit';

import type { ListOption } from '@internal';
import type { DateFormatter } from '@internationalized/date';

// In minutes since midnight.
export interface ClockLimits {
  readonly from: number;
  readonly to: number;
}

export interface ClockColumn {
  readonly kind: ColumnKind;
  readonly options: readonly ListOption[];
  // The time each row stands for, given the other columns.
  readonly targets: readonly number[];
  // Where the arrow keys start from.
  readonly current: number;
  readonly chosen: boolean;
}

export interface ColumnsOptions {
  readonly formatter: DateFormatter;
  readonly minutes: number | null;
  readonly start: number;
  readonly step: number;
  readonly limits: ClockLimits;
}

interface Rows {
  // The minutes from one row to the next, which is also how many each row covers.
  readonly size: number;
  readonly targets: readonly number[];
  readonly current: number;
  readonly exact: boolean;
}

export type ColumnKind = typeof KINDS[number];

const KINDS = [
  'hour',
  'minute',
  'dayPeriod',
] as const;
const HOUR = 60;
const DAY = LAST_MINUTE + 1;
const HALF = DAY / 2;

export const WHOLE_DAY: ClockLimits = {
  from: 0,
  to: LAST_MINUTE,
};

const partsAt = (formatter: DateFormatter, minutes: number): Intl.DateTimeFormatPart[] => {
  const date = atMinutes(TIME_DAY, minutes).toDate('UTC');

  return formatter.formatToParts(date);
};

const rowsOf = (kind: ColumnKind, at: number, step: number, halved: boolean): Rows => {
  const minute = at % HOUR;
  const span = halved ? HALF : DAY;
  const first = Math.floor(at / span) * span;

  if (kind === 'minute') {
    const hour = at - minute;

    const minuteRows: Rows = {
      size: 1,
      targets: range(hour, hour + HOUR, step),
      current: Math.floor(minute / step),
      exact: minute % step === 0,
    };

    return minuteRows;
  }

  const hourRows: Rows = {
    size: HOUR,
    targets: range(first + minute, first + span, HOUR),
    current: Math.floor((at - first) / HOUR),
    exact: true,
  };
  const halfRows: Rows = {
    size: HALF,
    targets: [at % HALF, at % HALF + HALF],
    current: Math.floor(at / HALF),
    exact: true,
  };

  return kind === 'hour' ? hourRows : halfRows;
};

// The columns a locale writes a time in, in its own order and words.
export const columnsOf = ({
  formatter,
  minutes,
  start,
  step,
  limits,
}: ColumnsOptions): readonly ClockColumn[] => {
  const at = minutes ?? start;
  const drawn = partsAt(formatter, at);
  const halved = drawn
    .some(({ type }) => {
      return type === 'dayPeriod';
    });

  return drawn
    .flatMap(({ type }) => {
      return KINDS
        .filter((kind) => {
          return kind === type;
        });
    })
    .map((kind) => {
      const {
        size,
        targets,
        current,
        exact,
      } = rowsOf(kind, at, step, halved);

      const options = targets
        .map((target, index) => {
          const begins = target - target % size;
          const label = partsAt(formatter, target)
            .filter(({ type }) => {
              return type === kind;
            })
            .map(({ value }) => {
              return value;
            })
            .join('');

          const option: ListOption = {
            value: String(index),
            label,
            disabled: begins + size - 1 < limits.from || begins > limits.to,
          };

          return option;
        });

      const column: ClockColumn = {
        kind,
        options,
        targets: targets
          .map((target) => {
            return clamp(target, limits.from, limits.to);
          }),
        current,
        chosen: minutes !== null && exact,
      };

      return column;
    });
};
