import { useMachine } from '@hooks/useMachine.ts';
import {
  type DateValue,
  getLocalTimeZone,
  toCalendarDate,
  today,
} from '@internationalized/date';
import { type Presence, usePresence } from '@utils/presenceUtils.ts';
import * as datePicker from '@zag-js/date-picker';
import {
  useEffect,
  useEffectEvent,
  useId,
} from 'react';

import { connectCalendar } from '../../calendar/utils/connectUtils.ts';
import { isOutside } from '../../date-input/utils/limitUtils.ts';
import { onDay } from '../utils/dayTimeUtils.ts';

import type { PropTypes } from '@zag-js/react';
import type { MonthPickerProps } from '../DatePicker.tsx';

export interface PopupMonthOptions extends MonthPickerProps {
  readonly triggerLabel: string;
  readonly readOnly: boolean;
  readonly disabled: boolean;
}

export interface PopupMonth extends Presence {
  readonly api: datePicker.Api<PropTypes>;
  // Of the field the popup stands under.
  readonly controlId: string;
  // The day it opens on.
  readonly shown: DateValue;
}

const POSITIONING = {
  placement: 'bottom-start',
  gutter: 6,
  strategy: 'fixed',
} as const;

export const usePopupMonth = ({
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
  readOnly,
  disabled,
  triggerLabel,
  previousLabel,
  nextLabel,
  viewLabel,
  dayLabel,
}: PopupMonthOptions): PopupMonth => {
  const id = useId();
  const controlId = `${id}-control`;
  const zone = timeZone ?? getLocalTimeZone();
  const picked = time && value !== null ? toCalendarDate(value) : value;
  const shown = picked ?? defaultFocusedValue ?? today(zone);
  // Zag 1.50 moves a date outside the limits to the nearest one inside, and would mark that as picked.
  const earliest = time && min ? toCalendarDate(min) : min;
  const latest = time && max ? toCalendarDate(max) : max;
  const drawable = picked !== null && !isOutside(picked, earliest, latest);

  const service = useMachine(datePicker.machine, {
    id,
    ids: { control: controlId },
    value: drawable ? [picked] : [],
    defaultFocusedValue: shown,
    fixedWeeks: true,
    min: earliest,
    max: latest,
    closeOnSelect: !time,
    isDateUnavailable,
    locale,
    timeZone: zone,
    readOnly,
    disabled,
    positioning: POSITIONING,
    translations: {
      content: label,
      trigger: () => {
        return triggerLabel;
      },
      prevTrigger: previousLabel,
      nextTrigger: nextLabel,
      viewTrigger: viewLabel,
      dayCell: dayLabel,
    },
    onValueChange: (details) => {
      details.value
        .forEach((date) => {
          onValueChange(time ? onDay(date, value, min, max) : date);
        });
    },
  });
  const api = connectCalendar(service);
  const presence = usePresence(api.open);
  const { mounted } = presence;
  const shownDay = shown.toString();

  const showDay = useEffectEvent(() => {
    api.setFocusedValue(shown);
  });

  // Zag 1.50 opens on the month last looked at. Put back out of sight, so that it does not turn as it opens.
  useEffect(() => {
    if (!mounted) {
      showDay();
    }
  }, [mounted, shownDay]);

  const popup: PopupMonth = {
    ...presence,
    api,
    controlId,
    shown,
  };

  return popup;
};
