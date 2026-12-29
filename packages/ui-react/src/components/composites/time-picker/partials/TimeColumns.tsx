import {
  part,
  type StyleProp,
  timePickerStyles as styles,
} from '@burni-ui/design';
import { DateFormatter } from '@internationalized/date';
import { START, TIME_ONLY } from '@primitives/date-input/utils/partsUtils.ts';
import { upperFirst } from 'es-toolkit';

import { type ClockLimits, columnsOf } from '../utils/columnUtils.ts';

import { TimeColumn } from './TimeColumn.tsx';

import type { FC, KeyboardEvent } from 'react';

export interface TimeColumnsProps {
  // Minutes since midnight. Null is no time yet.
  readonly minutes: number | null;
  readonly onMinutesChange: (minutes: number) => void;
  readonly limits: ClockLimits;
  readonly step?: number | undefined;
  readonly locale: string;
  readonly style?: StyleProp;
}

const LISTS = '[role="listbox"]';
const STEPS: Readonly<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
};

// The arrow keys across go from one column to the next, as they do between the parts of the field.
const moveAcross = (event: KeyboardEvent<HTMLElement>): void => {
  const { key, currentTarget } = event;
  const lists = Array.from(currentTarget.querySelectorAll<HTMLElement>(LISTS));
  const { activeElement } = currentTarget.ownerDocument;
  const step = STEPS[key];

  if (step !== undefined) {
    const from = lists
      .findIndex((list) => {
        return list === activeElement;
      });

    event.preventDefault();
    lists[from + step]?.focus();
  }
};

export const TimeColumns: FC<TimeColumnsProps> = ({
  minutes,
  onMinutesChange,
  limits,
  step = 5,
  locale,
  style,
}) => {
  const formatter = new DateFormatter(locale, TIME_ONLY);
  const names = new Intl.DisplayNames(locale, { type: 'dateTimeField' });
  const columns = columnsOf({
    formatter,
    minutes,
    start: START,
    step,
    limits,
  });

  return (
    // A time reads from the left on a right-to-left page too.
    <div
      {...part('burni-time-columns', styles.columns, style)}
      role="presentation"
      dir="ltr"
      onKeyDown={moveAcross}
    >
      {columns
        .map((column) => {
          const name = String(names.of(column.kind));
          const label = upperFirst(name);

          return (
            <TimeColumn
              key={column.kind}
              column={column}
              label={label}
              onMinutesChange={onMinutesChange}
            />
          );
        })}
    </div>
  );
};
