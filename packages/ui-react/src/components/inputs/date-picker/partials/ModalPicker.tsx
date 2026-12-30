import { datePickerStyles as styles } from '@burni-ui/design';
import {
  DateFormatter,
  type DateValue,
  getLocalTimeZone,
  toCalendarDate,
  today,
} from '@internationalized/date';
import {
  type FC,
  type RefObject,
  useId,
  useState,
} from 'react';

import { Button } from '../../../general/button/Button.tsx';
import { DialogWindow } from '../../../overlays/dialog/Dialog.tsx';
import { Calendar } from '../../calendar/Calendar.tsx';
import { isOutside } from '../../date-input/utils/limitUtils.ts';
import { dayInside, onDay } from '../utils/dayTimeUtils.ts';

import { DayTime } from './DayTime.tsx';

import type { MonthPickerProps } from '../DatePicker.tsx';

export interface ModalPickerProps extends MonthPickerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly triggerRef: RefObject<HTMLButtonElement | null>;
  readonly triggerLabel: string;
  readonly cancelLabel: string;
  readonly doneLabel: string;
}

const WRITTEN: Intl.DateTimeFormatOptions = {
  weekday: 'short',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
};
const CLOCK: Intl.DateTimeFormatOptions = {
  hour: 'numeric',
  minute: '2-digit',
};

const toDay = (date: DateValue): DateValue => {
  return toCalendarDate(date);
};

const CHOSEN = '.burni-calendar__cell[tabindex="0"]';

export const ModalPicker: FC<ModalPickerProps> = ({
  open,
  onClose,
  triggerRef,
  value,
  onValueChange,
  label,
  min,
  max,
  isDateUnavailable,
  defaultFocusedValue,
  locale,
  timeZone,
  time,
  emptyTimeLabel,
  triggerLabel,
  previousLabel,
  nextLabel,
  viewLabel,
  dayLabel,
  cancelLabel,
  doneLabel,
}) => {
  const monthId = useId();
  const zone = timeZone ?? getLocalTimeZone();
  const earliest = time && min ? toCalendarDate(min) : min;
  const latest = time && max ? toCalendarDate(max) : max;
  const drawable = value !== null && !isOutside(value, earliest, latest);
  const initial: readonly DateValue[] = drawable ? [value] : [];
  // Each opening is a picker of its own, which starts from the date and not from the choice last dropped.
  const [draft, setDraft] = useState(initial);
  const [day] = draft;
  const format: Intl.DateTimeFormatOptions = {
    ...WRITTEN,
    ...time && CLOCK,
    timeZone: zone,
  };
  const formatter = new DateFormatter(locale, format);
  const date = day?.toDate(zone);
  const written = date && formatter.format(date);

  const confirm = (): void => {
    draft
      .forEach((date) => {
        onValueChange(date);
      });

    onClose();
  };

  const pick = (days: readonly DateValue[]): void => {
    const dated = days
      .map((date) => {
        return time ? onDay(date, day ?? null, min, max) : date;
      });

    setDraft(dated);
  };

  const month = (
    <Calendar
      id={monthId}
      value={time ? draft.map(toDay) : draft}
      onValueChange={pick}
      label={label}
      defaultFocusedValue={value ?? defaultFocusedValue}
      min={earliest}
      max={latest}
      isDateUnavailable={isDateUnavailable}
      locale={locale}
      timeZone={zone}
      previousLabel={previousLabel}
      nextLabel={nextLabel}
      viewLabel={viewLabel}
      dayLabel={dayLabel}
    />
  );

  return (
    <DialogWindow
      open={open}
      onClose={onClose}
      title={label}
      note={written ?? triggerLabel}
      className="burni-date-picker__dialog"
      scrimStyle={styles.scrim}
      surfaceStyle={styles.dialog}
      initialFocusEl={() => {
        return document.querySelector<HTMLElement>(`[id="${monthId}"] ${CHOSEN}`);
      }}
      finalFocusEl={() => {
        return triggerRef.current;
      }}
      footer={(
        <>
          <Button size="sm" onClick={onClose}>{cancelLabel}</Button>
          <Button
            size="sm"
            variant="primary"
            onClick={confirm}
          >
            {doneLabel}
          </Button>
        </>
      )}
    >
      {time
        ? (
            <DayTime
              value={day ?? null}
              onValueChange={(date) => {
                setDraft([date]);
              }}
              day={dayInside(defaultFocusedValue ?? today(zone), min, max)}
              min={min}
              max={max}
              locale={locale}
              emptyTimeLabel={emptyTimeLabel}
            >
              {month}
            </DayTime>
          )
        : month}
    </DialogWindow>
  );
};
