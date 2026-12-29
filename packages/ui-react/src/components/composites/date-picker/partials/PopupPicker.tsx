import {
  datePickerStyles as styles,
  popSurface,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import {
  getLocalTimeZone,
  toCalendarDate,
  today,
} from '@internationalized/date';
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
  useEffect,
  useEffectEvent,
  useId,
  useRef,
} from 'react';

import { CalendarPanel } from '../../calendar/partials/CalendarPanel.tsx';
import { dayInside, onDay } from '../utils/dayTimeUtils.ts';

import { DayTime } from './DayTime.tsx';
import { PickerField } from './PickerField.tsx';

import type { PickerProps } from '../DatePicker.tsx';

const POSITIONING = {
  placement: 'bottom-start',
  gutter: 6,
  strategy: 'fixed',
} as const;
const STOPS = 'button, [tabindex="0"]';

export const PopupPicker: FC<PickerProps> = ({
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
  readOnly = false,
  disabled = false,
  triggerLabel = 'Choose a date',
  previousLabel,
  nextLabel,
  viewLabel,
  dayLabel,
  ...field
}) => {
  const id = useId();
  const controlId = `${id}-control`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const flat = useMaterialTier() === 'flat';
  const inDisabledFieldset = useInDisabledFieldset();
  const zone = timeZone ?? getLocalTimeZone();
  const picked = time && value !== null ? toCalendarDate(value) : value;
  const shown = picked ?? defaultFocusedValue ?? today(zone);
  // Zag 1.49 moves a date outside the limits to the nearest one inside, and would mark that as picked.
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
          onValueChange(time ? onDay(date, value, min, max) : date);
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

  // Zag 1.49 opens on the month last looked at. Put back out of sight, so that it does not turn as it opens.
  useEffect(() => {
    if (!mounted) {
      showDay();
    }
  }, [mounted, shownDay]);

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

  const contentProps = machinePart(
    api.getContentProps(),
    'burni-date-picker__panel',
    ...popSurface(flat, exiting),
    styles.panel,
    time && styles.panelTall,
  );

  const month = <CalendarPanel api={api} still={!open} />;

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
        open={open}
        triggerRef={triggerRef}
        triggerProps={api.getTriggerProps()}
      />
      {portal(
        <div {...api.getPositionerProps()}>
          <div
            ref={setNode}
            {...contentProps}
            {...panelHandlers}
            hidden={!mounted}
          >
            {time
              ? (
                  <DayTime
                    key={String(mounted)}
                    value={value}
                    onValueChange={onValueChange}
                    day={dayInside(shown, min, max)}
                    min={min}
                    max={max}
                    locale={locale}
                  >
                    {month}
                  </DayTime>
                )
              : month}
          </div>
        </div>,
      )}
    </>
  );
};
