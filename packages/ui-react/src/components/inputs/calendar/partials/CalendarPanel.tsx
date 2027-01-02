import {
  calendarStyles as styles,
  part,
} from '@burni-ui/design';
import { useCalendarTurn } from '@hooks/useCalendarTurn.ts';
import { Icon } from '@internal';
import { omit } from 'es-toolkit';

import { Button, type ButtonActionProps } from '../../../general/button/Button.tsx';

import { CalendarName } from './CalendarName.tsx';
import { DayGrid } from './DayGrid.tsx';
import { PeriodGrid } from './PeriodGrid.tsx';

import type { Api } from '@zag-js/date-picker';
import type { PropTypes } from '@zag-js/react';
import type { FC, ReactNode } from 'react';

export interface CalendarPanelProps {
  readonly api: Api<PropTypes>;
  // On its way out, when a grid that turned as well would be a second motion.
  readonly still?: boolean | undefined;
}

const PRESSABLE = ['disabled', 'onClick'] as const;

export const CalendarPanel: FC<CalendarPanelProps> = ({ api, still = false }) => {
  const {
    view,
    visibleRange,
    visibleRangeText,
  } = api;
  // Zag 1.50 writes a range calendar's one month twice, as "March 2026 - March 2026".
  const title = view === 'year' ? visibleRangeText.formatted : visibleRangeText.start;
  const viewProps = api.getViewTriggerProps({ view });
  const { tableRef } = useCalendarTurn({
    view,
    title,
    start: visibleRange.start,
    still,
  });
  const titled = view === 'year' || api.readOnly;

  const step = (control: ButtonActionProps['control'], name: 'chevronLeft' | 'chevronRight'): ReactNode => {
    const spent = control?.disabled === true && !api.disabled;
    // A button disabled under the keyboard drops the focus on the page body.
    const stepStyle = [styles.step, spent && styles.stepSpent];
    const markStyle = [styles.stepMark, spent && styles.stepMarkSpent];
    const kept = { ...control };
    const spentProps: ButtonActionProps['control'] = {
      ...omit(kept, PRESSABLE),
      'aria-disabled': spent,
    };

    return (
      <Button
        control={spent ? spentProps : control}
        variant="ghost"
        size="sm"
        style={stepStyle}
      >
        <Icon
          name={name}
          size={14}
          style={markStyle}
        />
      </Button>
    );
  };

  const previousStep = step(api.getPrevTriggerProps({ view }), 'chevronLeft');
  const nextStep = step(api.getNextTriggerProps({ view }), 'chevronRight');

  const name = <CalendarName title={title} still={still} />;
  const titleStyle = [styles.title, styles.titlePressable];
  const chevronStyle = [styles.chevron, view === 'month' && styles.chevronTurned];

  return (
    <>
      <div {...part('burni-calendar__header', styles.header)}>
        {titled
          ? <span {...part('burni-calendar__title', styles.title)}>{name}</span>
          : (
              <Button
                control={viewProps}
                variant="ghost"
                size="sm"
                className="burni-calendar__title"
                style={titleStyle}
              >
                {name}
                <Icon
                  name="chevronDown"
                  size={10}
                  style={chevronStyle}
                />
              </Button>
            )}
        {previousStep}
        {nextStep}
      </div>
      {view === 'day'
        ? (
            <DayGrid
              api={api}
              label={title}
              still={still}
              tableRef={tableRef}
            />
          )
        : (
            <PeriodGrid
              api={api}
              label={title}
              view={view}
              tableRef={tableRef}
            />
          )}
    </>
  );
};
