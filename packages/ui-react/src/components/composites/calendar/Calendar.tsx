import {
  calendarStyles as styles,
  cx,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { getLocalTimeZone, today } from '@internationalized/date';
import { useInDisabledFieldset } from '@primitives/fieldset/Fieldset.tsx';
import { machinePart } from '@utils/propsUtils.ts';
import * as datePicker from '@zag-js/date-picker';
import { normalizeProps } from '@zag-js/react';
import { compact } from 'es-toolkit';
import {
  type FC,
  useEffect,
  useEffectEvent,
  useId,
} from 'react';

import { CalendarPanel } from './partials/CalendarPanel.tsx';

import type {
  DateValue,
  DateView,
  DayTableCellState,
} from '@zag-js/date-picker';

export interface CalendarProps extends PassthroughProps {
  // Controlled. A range is its first day alone until the last one is picked.
  readonly value: readonly DateValue[];
  readonly onValueChange: (value: readonly DateValue[]) => void;
  // Names the calendar for a screen reader.
  readonly label: string;
  readonly selectionMode?: 'single' | 'range' | undefined;
  // The month shown first when nothing is picked. Today's, if left out.
  readonly defaultFocusedValue?: DateValue | undefined;
  readonly min?: DateValue | undefined;
  readonly max?: DateValue | undefined;
  readonly isDateUnavailable?: ((date: DateValue) => boolean)
    | undefined;
  readonly locale?: string | undefined;
  // Decides which day is today. The reader's own, so pass one when rendering on a server.
  readonly timeZone?: string | undefined;
  readonly readOnly?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly previousLabel?: ((view: DateView) => string)
    | undefined;
  readonly nextLabel?: ((view: DateView) => string)
    | undefined;
  readonly viewLabel?: ((view: DateView, nextView: DateView | undefined) => string)
    | undefined;
  readonly dayLabel?: ((state: DayTableCellState) => string)
    | undefined;
  readonly className?: string | undefined;
}

// Zag 1.49 counts its own clicks, so a value changed from outside mid-range leaves a hole or a lost day.
const picked = (previous: readonly DateValue[], next: readonly DateValue[]): DateValue[] => {
  const days = compact(next);

  if (previous.length !== 1 || days.length !== 1) {
    return days;
  }

  const range = [...previous, ...days];

  return range
    .toSorted((a, b) => {
      return a.compare(b);
    });
};

export const Calendar: FC<CalendarProps> = ({
  value,
  onValueChange,
  label,
  selectionMode = 'single',
  defaultFocusedValue,
  min,
  max,
  isDateUnavailable,
  locale = 'en-US',
  timeZone,
  readOnly = false,
  disabled = false,
  previousLabel,
  nextLabel,
  viewLabel,
  dayLabel,
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const inDisabledFieldset = useInDisabledFieldset();
  const zone = timeZone ?? getLocalTimeZone();

  const service = useMachine(datePicker.machine, {
    id,
    ids: { content: elementId },
    inline: true,
    // Zag 1.49 closes an inline calendar after a pick without this.
    closeOnSelect: false,
    fixedWeeks: true,
    value: [...value],
    selectionMode,
    defaultFocusedValue: value[0] ?? defaultFocusedValue ?? today(zone),
    min,
    max,
    isDateUnavailable,
    locale,
    timeZone: zone,
    readOnly,
    disabled: disabled || inDisabledFieldset,
    translations: {
      content: label,
      prevTrigger: previousLabel,
      nextTrigger: nextLabel,
      viewTrigger: viewLabel,
      dayCell: dayLabel,
    },
    onValueChange: (details) => {
      onValueChange(selectionMode === 'range' ? picked(value, details.value) : details.value);
    },
  });
  const api = datePicker.connect(service, normalizeProps);
  const [first] = value;
  const firstDay = first?.toString();

  const showFirst = useEffectEvent(() => {
    if (first !== undefined) {
      api.setFocusedValue(first);
    }
  });

  // Zag 1.49 stays on its month when the owner sets a day in another.
  useEffect(() => {
    showFirst();
  }, [firstDay]);

  const rootProps = machinePart(
    api.getContentProps(),
    cx('burni-calendar', className),
    styles.root,
    disabled && styles.disabled,
  );

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      <CalendarPanel api={api} />
    </div>
  );
};
