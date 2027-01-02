import { calendarStyles as styles, part } from '@burni-ui/design';
import { endOfMonth } from '@internationalized/date';

import { dayLook } from '../utils/dayLookUtils.ts';

import type { Api, DateValue } from '@zag-js/date-picker';
import type { PropTypes } from '@zag-js/react';
import type { FC, Ref } from 'react';

export interface LastDaysProps {
  readonly api: Api<PropTypes>;
  readonly start: DateValue;
  readonly bodyRef: Ref<HTMLTableSectionElement>;
}

// A month on its way out. Only its look: the machine finds its days by their ids and parts.
export const LastDays: FC<LastDaysProps> = ({
  api,
  start,
  bodyRef,
}) => {
  const visibleRange = {
    start,
    end: endOfMonth(start),
  };

  return (
    <div inert {...part('burni-calendar__last', styles.last)}>
      <table {...part('burni-calendar__last-table', styles.table)}>
        <thead>
          <tr>
            {api.weekDays
              .map((day) => {
                return <td key={day.long} {...part('burni-calendar__last-weekday', styles.weekday)} />;
              })}
          </tr>
        </thead>
        <tbody ref={bodyRef}>
          {api
            .getMonthWeeks(start)
            .map((week) => {
              return (
                <tr key={String(week[0])}>
                  {week
                    .map((value, column) => {
                      const look = dayLook(api, {
                        value,
                        disabled: api.disabled,
                        visibleRange,
                      }, column);

                      return (
                        <td key={String(value)} {...part('burni-calendar__last-slot', styles.slot)}>
                          <div {...part('burni-calendar__last-band', ...look.band)}>
                            <div {...part('burni-calendar__last-cell', ...look.day)}>{value.day}</div>
                          </div>
                        </td>
                      );
                    })}
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  );
};
