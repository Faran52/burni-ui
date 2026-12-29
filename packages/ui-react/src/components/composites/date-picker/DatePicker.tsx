import {
  cx,
  datePickerStyles as styles,
  popSurface,
  reset,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { Icon } from '@internal';
import {
  type DateValue,
  getLocalTimeZone,
  today,
} from '@internationalized/date';
import { DateField } from '@primitives/date-input/partials/DateField.tsx';
import { isOutside } from '@primitives/date-input/utils/limitUtils.ts';
import { useInDisabledFieldset } from '@primitives/fieldset/Fieldset.tsx';
import { useMaterialTier } from '@primitives/material/Material.tsx';
import { leaveByTab } from '@utils/popupUtils.ts';
import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as datePicker from '@zag-js/date-picker';
import { normalizeProps } from '@zag-js/react';
import {
  type FC,
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
} from 'react';

import { CalendarPanel } from '../calendar/partials/CalendarPanel.tsx';

import type { DateInputProps } from '@primitives/date-input/DateInput.tsx';
import type { CalendarProps } from '../calendar/Calendar.tsx';

type MonthProps = Pick<CalendarProps, 'defaultFocusedValue'
  | 'timeZone'
  | 'previousLabel'
  | 'nextLabel'
  | 'viewLabel'
  | 'dayLabel'>;

export interface DatePickerProps extends DateInputProps, MonthProps {
  // A day it is true of cannot be picked. One that is typed is kept and drawn as wrong.
  readonly isDateUnavailable?: ((date: DateValue) => boolean)
    | undefined;
  // Names the button that opens the calendar.
  readonly triggerLabel?: string | undefined;
}

const POSITIONING = {
  placement: 'bottom-start',
  gutter: 6,
  strategy: 'fixed',
} as const;
const STOPS = 'button, [tabindex="0"]';

// The field takes a press anywhere in it as one on its date.
const keepPress = (event: MouseEvent<HTMLElement>): void => {
  event.stopPropagation();
};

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
  readOnly = false,
  disabled = false,
  invalid,
  triggerLabel = 'Choose a date',
  previousLabel,
  nextLabel,
  viewLabel,
  dayLabel,
  className,
  ...field
}) => {
  const id = useId();
  const controlId = `${id}-control`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const flat = useMaterialTier() === 'flat';
  const inDisabledFieldset = useInDisabledFieldset();
  const zone = timeZone ?? getLocalTimeZone();
  const shown = value ?? defaultFocusedValue ?? today(zone);
  const barred = value !== null && isDateUnavailable?.(value) === true;
  // Zag 1.49 moves a date outside the limits to the nearest one inside, and would mark that as picked.
  const drawable = value !== null && !isOutside(value, min, max);

  const service = useMachine(datePicker.machine, {
    id,
    ids: { control: controlId },
    value: drawable ? [value] : [],
    defaultFocusedValue: shown,
    fixedWeeks: true,
    min,
    max,
    isDateUnavailable,
    locale,
    timeZone: zone,
    readOnly,
    disabled: disabled || inDisabledFieldset,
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
          onValueChange(date);
        });
    },
  });
  const api = datePicker.connect(service, normalizeProps);
  const { open } = api;
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(open);
  const shownDay = shown.toString();

  const showDay = useEffectEvent(() => {
    api.setFocusedValue(shown);
  });

  // Zag 1.49 opens on the month last looked at, unless a day it can draw is picked.
  useEffect(() => {
    if (open) {
      showDay();
    }
  }, [open, shownDay]);

  const panelHandlers = {
    onKeyDown: (event: KeyboardEvent<HTMLElement>): void => {
      leaveByTab(event, {
        stops: STOPS,
        trigger: triggerRef.current,
        onLeave: () => {
          api.setOpen(false);
        },
      });
    },
  };

  const triggerProps = machinePart(
    api.getTriggerProps(),
    'burni-date-picker__trigger',
    reset.bareButton,
    reset.focusRing,
    styles.trigger,
    open && styles.triggerOpen,
  );
  const contentProps = machinePart(
    api.getContentProps(),
    'burni-date-picker__panel',
    ...popSurface(flat, exiting),
    styles.panel,
  );

  const trigger = (
    <button
      type="button"
      {...triggerProps}
      ref={triggerRef}
      onMouseDown={keepPress}
    >
      <Icon name="calendar" size={14} />
    </button>
  );

  return (
    <>
      <DateField
        {...field}
        value={value}
        onValueChange={onValueChange}
        label={label}
        min={min}
        max={max}
        locale={locale}
        readOnly={readOnly}
        disabled={disabled}
        invalid={invalid ?? (barred || undefined)}
        controlId={controlId}
        trailing={readOnly ? undefined : trigger}
        className={cx('burni-date-picker', className)}
      />
      {portal(
        <div {...api.getPositionerProps()}>
          <div
            ref={setNode}
            {...contentProps}
            {...panelHandlers}
            hidden={!mounted}
          >
            <CalendarPanel api={api} />
          </div>
        </div>,
      )}
    </>
  );
};
