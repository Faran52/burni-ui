import { datePickerStyles as styles, part } from '@burni-ui/design';
import { atMinutes, minutesOf } from '@primitives/date-input/utils/partsUtils.ts';

import { TimeDial } from '../../time-picker/partials/TimeDial.tsx';
import { limitsOn } from '../utils/dayTimeUtils.ts';

import type { DateValue } from '@internationalized/date';
import type { FC, ReactNode } from 'react';

export interface DayTimeProps {
  // The month.
  readonly children: ReactNode;
  readonly value: DateValue | null;
  readonly onValueChange: (value: DateValue) => void;
  // The day a time is given to when none is chosen yet.
  readonly day: DateValue;
  readonly min: DateValue | undefined;
  readonly max: DateValue | undefined;
  readonly locale: string;
  readonly emptyTimeLabel: string;
}

export const DayTime: FC<DayTimeProps> = ({
  children,
  value,
  onValueChange,
  day,
  min,
  max,
  locale,
  emptyTimeLabel,
}) => {
  const on = value ?? day;

  return (
    <div {...part('burni-date-picker__day-time', styles.dayTime)}>
      <div {...part('burni-date-picker__day', styles.day)}>{children}</div>
      <TimeDial
        minutes={value && minutesOf(value)}
        onMinutesChange={(minutes) => {
          onValueChange(atMinutes(on, minutes));
        }}
        limits={limitsOn(on, min, max)}
        locale={locale}
        emptyLabel={emptyTimeLabel}
        style={styles.time}
      />
    </div>
  );
};
