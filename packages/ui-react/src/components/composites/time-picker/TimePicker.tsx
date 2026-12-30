import { popSurface, timePickerStyles as styles } from '@burni-ui/design';
import { useBend } from '@hooks/useBend.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { usePickerOpening } from '@hooks/usePickerOpening.ts';
import {
  minutesOf,
  readTime,
  RULES,
} from '@primitives/date-input/utils/partsUtils.ts';
import { useInDisabledFieldset } from '@primitives/fieldset/Fieldset.tsx';
import { useMaterialTier } from '@primitives/material/Material.tsx';
import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as popover from '@zag-js/popover';
import { normalizeProps } from '@zag-js/react';
import {
  type FC,
  useId,
  useRef,
} from 'react';

import { PickerField } from '../date-picker/partials/PickerField.tsx';

import { ModalDial } from './partials/ModalDial.tsx';
import { TimeDial } from './partials/TimeDial.tsx';
import { WHOLE_DAY } from './utils/clockUtils.ts';

import type { DateInputProps } from '@primitives/date-input/DateInput.tsx';

type Reshaped = 'value' | 'onValueChange' | 'min' | 'max';

export interface TimePickerProps extends Omit<DateInputProps, Reshaped> {
  // Controlled, as HH:mm on a 24-hour clock. Null is no time, and what one with an empty segment reports.
  readonly value: string | null;
  readonly onValueChange: (value: string | null) => void;
  readonly min?: string | undefined;
  readonly max?: string | undefined;
  // The minutes from one stop of the dial to the next under a pointer. Any minute can be typed.
  readonly minuteStep?: number | undefined;
  // Names the button that opens the dial.
  readonly triggerLabel?: string | undefined;
  // What a screen reader is told of the time while none is chosen.
  readonly emptyTimeLabel?: string | undefined;
  // Opens in the middle of the window, and holds the choice until it is confirmed. Left out, it does so on a phone.
  readonly modal?: boolean | undefined;
  // The two buttons under a modal dial.
  readonly cancelLabel?: string | undefined;
  readonly doneLabel?: string | undefined;
}

const POSITIONING = {
  placement: 'bottom-end',
  gutter: 6,
  strategy: 'fixed',
} as const;
const { write } = RULES.time;

export const TimePicker: FC<TimePickerProps> = ({
  value,
  onValueChange,
  label,
  min,
  max,
  minuteStep = 5,
  locale = 'en-US',
  disabled = false,
  triggerLabel = 'Choose a time',
  emptyTimeLabel = 'No time',
  modal,
  cancelLabel = 'Cancel',
  doneLabel = 'Done',
  ...field
}) => {
  const id = useId();
  const controlId = `${id}-control`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const flat = useMaterialTier() === 'flat';
  const inert = useInDisabledFieldset() || disabled;
  const time = value === null ? null : readTime(value);
  const earliest = min === undefined ? undefined : readTime(min);
  const latest = max === undefined ? undefined : readTime(max);

  const limits = {
    from: earliest ? minutesOf(earliest) : WHOLE_DAY.from,
    to: latest ? minutesOf(latest) : WHOLE_DAY.to,
  };

  const service = useMachine(popover.machine, {
    id,
    ids: { anchor: controlId },
    positioning: POSITIONING,
    initialFocusEl: () => {
      return faceRef.current;
    },
  });
  const api = popover.connect(service, normalizeProps);
  const { open } = api;
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(open);
  const bend = useBend(setNode);

  const contentProps = machinePart(
    api.getContentProps(),
    'burni-time-picker__panel',
    ...popSurface(flat, exiting),
    styles.panel,
  );
  const popupButton = {
    ...api.getTriggerProps(),
    'disabled': inert,
    'aria-label': triggerLabel,
  };
  const {
    asWindow,
    windowOpen,
    closeWindow,
    opening,
    triggerProps,
  } = usePickerOpening({
    modal,
    popupOpen: open,
    popupButton,
    disabled: inert,
    triggerLabel,
  });
  const dial = {
    minutes: time && minutesOf(time),
    onMinutesChange: (minutes: number): void => {
      const next = readTime('00:00').add({ minutes });

      onValueChange(write(next));
    },
    limits,
    step: minuteStep,
    locale,
    emptyLabel: emptyTimeLabel,
  };

  return (
    <>
      <PickerField
        {...field}
        parts="time"
        block="burni-time-picker"
        icon="clock"
        value={time}
        onValueChange={(next) => {
          onValueChange(next && write(next));
        }}
        label={label}
        min={earliest}
        max={latest}
        locale={locale}
        disabled={disabled}
        controlId={controlId}
        open={windowOpen || open}
        triggerRef={triggerRef}
        triggerProps={triggerProps}
      />
      {asWindow
        ? (
            <ModalDial
              key={opening}
              {...dial}
              open={windowOpen}
              onClose={closeWindow}
              triggerRef={triggerRef}
              label={label}
              triggerLabel={triggerLabel}
              cancelLabel={cancelLabel}
              doneLabel={doneLabel}
            />
          )
        : portal(
            <div {...api.getPositionerProps()}>
              <div
                ref={bend}
                {...contentProps}
                aria-label={label}
                hidden={!mounted}
              >
                <TimeDial
                  key={String(mounted)}
                  {...dial}
                  faceRef={faceRef}
                />
              </div>
            </div>,
          )}
    </>
  );
};
