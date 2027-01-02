import { calendarStyles as styles, part } from '@burni-ui/design';
import { useTitleTrade } from '@hooks/useTitleTrade.ts';

import type { FC } from 'react';

export interface CalendarNameProps {
  readonly title: string;
  // On its way out, when a title that faded as well would be a second motion.
  readonly still: boolean;
}

export const CalendarName: FC<CalendarNameProps> = ({ title, still }) => {
  const {
    last,
    holderRef,
    titleRef,
    lastRef,
  } = useTitleTrade(title, still);

  return (
    <span ref={holderRef} {...part('burni-calendar__names', styles.names)}>
      <span ref={titleRef} {...part('burni-calendar__name')}>{title}</span>
      {last !== null && (
        <span
          key={last}
          ref={lastRef}
          aria-hidden
          {...part('burni-calendar__last-name', styles.lastName)}
        >
          {last}
        </span>
      )}
    </span>
  );
};
