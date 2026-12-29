import {
  calendarStyles as styles,
  part,
} from '@burni-ui/design';
import { Icon } from '@internal';
import { Button, type ButtonProps } from '@primitives/button/Button.tsx';
import { omit } from 'es-toolkit';

import { DayGrid } from './DayGrid.tsx';
import { PeriodGrid } from './PeriodGrid.tsx';

import type { Api } from '@zag-js/date-picker';
import type { PropTypes } from '@zag-js/react';
import type { FC, ReactNode } from 'react';

export interface CalendarPanelProps {
  readonly api: Api<PropTypes>;
}

const PRESSABLE = ['disabled', 'onClick'] as const;

export const CalendarPanel: FC<CalendarPanelProps> = ({ api }) => {
  const { view, visibleRangeText } = api;
  // Zag 1.49 writes a range calendar's one month twice, as "March 2026 - March 2026".
  const title = view === 'year' ? visibleRangeText.formatted : visibleRangeText.start;
  const viewProps = api.getViewTriggerProps({ view });
  const titled = view === 'year' || api.readOnly;

  const step = (control: ButtonProps['control'], name: 'chevronLeft' | 'chevronRight'): ReactNode => {
    const spent = control?.disabled === true && !api.disabled;
    // A button disabled under the keyboard drops the focus on the page body.
    const stepStyle = [styles.step, spent && styles.stepSpent];
    const kept = { ...control };
    const spentProps: ButtonProps['control'] = {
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
        <Icon name={name} size={14} />
      </Button>
    );
  };

  const previousStep = step(api.getPrevTriggerProps({ view }), 'chevronLeft');
  const nextStep = step(api.getNextTriggerProps({ view }), 'chevronRight');

  return (
    <>
      <div {...part('burni-calendar__header', styles.header)}>
        {titled
          ? <span {...part('burni-calendar__title', styles.title)}>{title}</span>
          : (
              <Button
                control={viewProps}
                variant="ghost"
                size="sm"
                className="burni-calendar__title"
                style={styles.title}
              >
                {title}
              </Button>
            )}
        {previousStep}
        {nextStep}
      </div>
      {view === 'day'
        ? <DayGrid api={api} label={title} />
        : (
            <PeriodGrid
              api={api}
              label={title}
              view={view}
            />
          )}
    </>
  );
};
