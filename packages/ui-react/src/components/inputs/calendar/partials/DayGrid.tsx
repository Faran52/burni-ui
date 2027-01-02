import {
  calendarStyles as styles,
  part,
  reset,
} from '@burni-ui/design';
import { useMonthSlide } from '@hooks/useMonthSlide.ts';
import { machinePart } from '@utils/propsUtils.ts';

import { dayLook } from '../utils/dayLookUtils.ts';

import { LastDays } from './LastDays.tsx';

import type { Api } from '@zag-js/date-picker';
import type { PropTypes } from '@zag-js/react';
import type { FC, Ref } from 'react';

export interface DayGridProps {
  readonly api: Api<PropTypes>;
  readonly label: string;
  readonly still: boolean;
  readonly tableRef: Ref<HTMLTableElement>;
}

export const DayGrid: FC<DayGridProps> = ({
  api,
  label,
  still,
  tableRef,
}) => {
  const { disabled } = api;
  const {
    last,
    bodyRef,
    lastBodyRef,
  } = useMonthSlide(api.visibleRange.start, still);
  const tableProps = machinePart(api.getTableProps(), 'burni-calendar__table', styles.table);

  return (
    <div {...part('burni-calendar__month', styles.month)}>
      <table
        {...tableProps}
        ref={tableRef}
        aria-label={label}
      >
        <thead {...api.getTableHeadProps()}>
          <tr {...api.getTableRowProps()}>
            {api.weekDays
              .map((day) => {
                const headProps = machinePart(
                  api.getTableHeaderProps(),
                  'burni-calendar__weekday',
                  styles.weekday,
                );

                return <th key={day.long} {...headProps}>{day.short}</th>;
              })}
          </tr>
        </thead>
        <tbody {...api.getTableBodyProps()} ref={bodyRef}>
          {api.weeks
            .map((week) => {
              return (
                <tr key={String(week[0])} {...api.getTableRowProps()}>
                  {week
                    .map((value, column) => {
                      const cell = {
                        value,
                        disabled,
                      };
                      const look = dayLook(api, cell, column);
                      const bandProps = part('burni-calendar__band', ...look.band);
                      const triggerProps = machinePart(
                        api.getDayTableCellTriggerProps(cell),
                        'burni-calendar__cell',
                        reset.focusRing,
                        ...look.day,
                      );

                      const slotProps = machinePart(
                        api.getDayTableCellProps(cell),
                        'burni-calendar__slot',
                        styles.slot,
                      );

                      return (
                        <td key={String(value)} {...slotProps}>
                          <div {...bandProps}>
                            <div {...triggerProps}>{value.day}</div>
                          </div>
                        </td>
                      );
                    })}
                </tr>
              );
            })}
        </tbody>
      </table>
      {last && (
        <LastDays
          key={String(last)}
          api={api}
          start={last}
          bodyRef={lastBodyRef}
        />
      )}
    </div>
  );
};
