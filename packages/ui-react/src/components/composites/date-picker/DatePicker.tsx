import { useNarrowWindow } from '@hooks/useNarrowWindow.ts';
import { useInDisabledFieldset } from '@primitives/fieldset/Fieldset.tsx';
import { mergeProps } from '@zag-js/react';
import {
  type FC,
  useRef,
  useState,
} from 'react';

import { usePopupMonth } from './hooks/usePopupMonth.ts';
import { ModalPicker } from './partials/ModalPicker.tsx';
import { PickerField } from './partials/PickerField.tsx';
import { PopupPicker } from './partials/PopupPicker.tsx';

import type { DateValue } from '@internationalized/date';
import type { DateInputProps } from '@primitives/date-input/DateInput.tsx';
import type { CalendarProps } from '../calendar/Calendar.tsx';

type MonthProps = Pick<CalendarProps, 'defaultFocusedValue'
  | 'timeZone'
  | 'previousLabel'
  | 'nextLabel'
  | 'viewLabel'
  | 'dayLabel'>;

// What both ways of opening the calendar are given.
export interface PickerProps extends DateInputProps, MonthProps {
  // A day it is true of cannot be picked. One that is typed is kept and drawn as wrong.
  readonly isDateUnavailable?: ((date: DateValue) => boolean)
    | undefined;
  // Types and picks a time as well, and the value is a CalendarDateTime.
  readonly time?: boolean | undefined;
  // What a screen reader is told of the time while none is chosen.
  readonly emptyTimeLabel?: string | undefined;
  // Names the button that opens the calendar.
  readonly triggerLabel?: string | undefined;
}

type Month = 'value' | 'onValueChange' | 'label' | 'min' | 'max' | 'isDateUnavailable';

// What the month and the time are given, however they open.
export interface MonthPickerProps extends Pick<PickerProps, Month>, MonthProps {
  readonly locale: string;
  readonly time: boolean;
  readonly emptyTimeLabel: string;
}

export interface DatePickerProps extends PickerProps {
  // Opens in the middle of the window, and holds the choice until it is confirmed. Left out, it does so on a phone.
  readonly modal?: boolean | undefined;
  // The two buttons under a modal calendar.
  readonly cancelLabel?: string | undefined;
  readonly doneLabel?: string | undefined;
}

export const DatePicker: FC<DatePickerProps> = ({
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
  modal,
  readOnly = false,
  disabled = false,
  triggerLabel = 'Choose a date',
  emptyTimeLabel = 'No time',
  previousLabel,
  nextLabel,
  viewLabel,
  dayLabel,
  cancelLabel = 'Cancel',
  doneLabel = 'Done',
  ...field
}) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inert = useInDisabledFieldset() || disabled;
  const narrow = useNarrowWindow();
  const wanted = modal ?? narrow;
  // The way it last opened, which a window that is resized or turned does not change until it opens again.
  const [opened, setOpened] = useState<boolean>();
  const [windowOpen, setWindowOpen] = useState(false);
  const [opening, setOpening] = useState(0);
  const month = {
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
    previousLabel,
    nextLabel,
    viewLabel,
    dayLabel,
  };
  const popup = usePopupMonth({
    ...month,
    readOnly,
    disabled: inert,
    triggerLabel,
  });
  const { api, controlId } = popup;
  const { open: popupOpen } = api;

  const popupButton = api.getTriggerProps();
  const windowTrigger = {
    // By which a popup that closes in a window made narrow finds the button to give the focus back to.
    'id': popupButton.id,
    'disabled': inert,
    'aria-label': triggerLabel,
    'aria-haspopup': 'dialog',
    'aria-expanded': windowOpen,
    'onClick': () => {
      setOpened(true);
      setOpening(opening + 1);
      setWindowOpen(true);
    },
  } as const;
  const popupTrigger = mergeProps(popupButton, {
    onClick: () => {
      setOpened(false);
    },
  });
  const byWindow = windowOpen || (wanted && !popupOpen);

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
        readOnly={readOnly}
        disabled={disabled}
        controlId={controlId}
        open={windowOpen || popupOpen}
        triggerRef={triggerRef}
        triggerProps={byWindow ? windowTrigger : popupTrigger}
      />
      {opened ?? wanted
        ? (
            <ModalPicker
              key={opening}
              {...month}
              open={windowOpen}
              onClose={() => {
                setWindowOpen(false);
              }}
              triggerRef={triggerRef}
              triggerLabel={triggerLabel}
              cancelLabel={cancelLabel}
              doneLabel={doneLabel}
            />
          )
        : (
            <PopupPicker
              popup={popup}
              triggerRef={triggerRef}
              value={value}
              onValueChange={onValueChange}
              min={min}
              max={max}
              locale={locale}
              time={time}
              emptyTimeLabel={emptyTimeLabel}
            />
          )}
    </>
  );
};
