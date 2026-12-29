import { datePickerStyles as styles } from '@burni-ui/design';
import {
  DateFormatter,
  type DateValue,
  getLocalTimeZone,
  toCalendarDate,
  today,
} from '@internationalized/date';
import { Button } from '@primitives/button/Button.tsx';
import { isOutside } from '@primitives/date-input/utils/limitUtils.ts';
import { useInDisabledFieldset } from '@primitives/fieldset/Fieldset.tsx';
import {
  type FC,
  useId,
  useRef,
  useState,
} from 'react';

import { Calendar } from '../../calendar/Calendar.tsx';
import { DialogWindow } from '../../dialog/Dialog.tsx';
import { dayInside, onDay } from '../utils/dayTimeUtils.ts';

import { DayTime } from './DayTime.tsx';
import { PickerField } from './PickerField.tsx';

import type { PickerProps } from '../DatePicker.tsx';

export interface ModalPickerProps extends PickerProps {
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
  value,
  onValueChange,
  label,
  min,
  max,
  isDateUnavailable,
  defaultFocusedValue,
  locale = 'en-US',
  timeZone,
  time = false,
  disabled = false,
  triggerLabel = 'Choose a date',
  previousLabel,
  nextLabel,
  viewLabel,
  dayLabel,
  cancelLabel,
  doneLabel,
  ...field
}) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const monthId = useId();
  const inert = useInDisabledFieldset() || disabled;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<readonly DateValue[]>([]);
  // Each opening is a calendar of its own, on the month of the date and not the one last looked at.
  const [opening, setOpening] = useState(0);
  const zone = timeZone ?? getLocalTimeZone();
  const [day] = draft;
  const earliest = time && min ? toCalendarDate(min) : min;
  const latest = time && max ? toCalendarDate(max) : max;
  const drawable = value !== null && !isOutside(value, earliest, latest);
  const format: Intl.DateTimeFormatOptions = {
    ...WRITTEN,
    ...time && CLOCK,
    timeZone: zone,
  };
  const formatter = new DateFormatter(locale, format);
  const date = day?.toDate(zone);
  const written = date && formatter.format(date);

  const show = (): void => {
    const days = drawable ? [value] : [];

    setDraft(days);
    setOpening(opening + 1);
    setOpen(true);
  };

  const drop = (): void => {
    setOpen(false);
  };

  const confirm = (): void => {
    draft
      .forEach((date) => {
        onValueChange(date);
      });

    drop();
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
      key={opening}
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

  const triggerProps = {
    'disabled': inert,
    'aria-label': triggerLabel,
    'aria-haspopup': 'dialog',
    'aria-expanded': open,
    'onClick': show,
  } as const;

  return (
    <>
      <PickerField
        {...field}
        parts={time ? 'dayTime' : 'day'}
        value={value}
        onValueChange={onValueChange}
        label={label}
        min={min}
        max={max}
        isDateUnavailable={isDateUnavailable}
        locale={locale}
        disabled={disabled}
        open={open}
        triggerRef={triggerRef}
        triggerProps={triggerProps}
      />
      <DialogWindow
        open={open}
        onClose={drop}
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
            <Button size="sm" onClick={drop}>{cancelLabel}</Button>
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
                key={opening}
                value={day ?? null}
                onValueChange={(date) => {
                  setDraft([date]);
                }}
                day={dayInside(defaultFocusedValue ?? today(zone), min, max)}
                min={min}
                max={max}
                locale={locale}
              >
                {month}
              </DayTime>
            )
          : month}
      </DialogWindow>
    </>
  );
};
