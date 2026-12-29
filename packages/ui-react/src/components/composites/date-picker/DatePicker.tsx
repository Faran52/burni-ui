import { ModalPicker } from './partials/ModalPicker.tsx';
import { PopupPicker } from './partials/PopupPicker.tsx';

import type { DateValue } from '@internationalized/date';
import type { DateInputProps } from '@primitives/date-input/DateInput.tsx';
import type { FC } from 'react';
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
  // Names the button that opens the calendar.
  readonly triggerLabel?: string | undefined;
}

export interface DatePickerProps extends PickerProps {
  // Opens in the middle of the window, and holds the choice until it is confirmed.
  readonly modal?: boolean | undefined;
  // The two buttons under a modal calendar.
  readonly cancelLabel?: string | undefined;
  readonly doneLabel?: string | undefined;
}

export const DatePicker: FC<DatePickerProps> = ({
  modal = false,
  cancelLabel = 'Cancel',
  doneLabel = 'Done',
  ...picker
}) => {
  return modal
    ? (
        <ModalPicker
          {...picker}
          cancelLabel={cancelLabel}
          doneLabel={doneLabel}
        />
      )
    : <PopupPicker {...picker} />;
};
