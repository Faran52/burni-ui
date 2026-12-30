import { datePickerStyles as styles, popSurface } from '@burni-ui/design';
import { useBend } from '@hooks/useBend.ts';
import { leaveByTab } from '@utils/popupUtils.ts';
import { portal } from '@utils/portalUtils.tsx';
import { machinePart } from '@utils/propsUtils.ts';

import { useMaterialTier } from '../../../layout/material/Material.tsx';
import { CalendarPanel } from '../../calendar/partials/CalendarPanel.tsx';
import { dayInside } from '../utils/dayTimeUtils.ts';

import { DayTime } from './DayTime.tsx';

import type {
  FC,
  KeyboardEvent,
  RefObject,
} from 'react';
import type { MonthPickerProps } from '../DatePicker.tsx';
import type { PopupMonth } from '../hooks/usePopupMonth.ts';

type Shared = 'value' | 'onValueChange' | 'min' | 'max' | 'locale' | 'time' | 'emptyTimeLabel';

export interface PopupPickerProps extends Pick<MonthPickerProps, Shared> {
  readonly popup: PopupMonth;
  readonly triggerRef: RefObject<HTMLButtonElement | null>;
}

const STOPS = 'button, [tabindex="0"]';

export const PopupPicker: FC<PopupPickerProps> = ({
  popup,
  triggerRef,
  value,
  onValueChange,
  min,
  max,
  locale,
  time,
  emptyTimeLabel,
}) => {
  const {
    api,
    shown,
    mounted,
    exiting,
    setNode,
  } = popup;
  const bend = useBend(setNode);
  const flat = useMaterialTier() === 'flat';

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

  const month = <CalendarPanel api={api} still={!api.open} />;

  return portal(
    <div {...api.getPositionerProps()}>
      <div
        ref={bend}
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
                emptyTimeLabel={emptyTimeLabel}
              >
                {month}
              </DayTime>
            )
          : month}
      </div>
    </div>,
  );
};
