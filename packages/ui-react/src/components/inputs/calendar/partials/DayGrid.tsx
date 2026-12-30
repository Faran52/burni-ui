import {
  calendarStyles as styles,
  part,
  reset,
} from '@burni-ui/design';
import { machinePart } from '@utils/propsUtils.ts';

import type { Api } from '@zag-js/date-picker';
import type { PropTypes } from '@zag-js/react';
import type { FC, Ref } from 'react';

export interface DayGridProps {
  readonly api: Api<PropTypes>;
  readonly label: string;
  readonly tableRef: Ref<HTMLTableElement>;
}

export const DayGrid: FC<DayGridProps> = ({
  api,
  label,
  tableRef,
}) => {
  const { disabled, readOnly } = api;
  const tableProps = machinePart(api.getTableProps(), 'burni-calendar__table', styles.table);

  return (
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
      <tbody {...api.getTableBodyProps()}>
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
                    const state = api.getDayTableCellState(cell);
                    const selected = state.selected && !state.outsideRange;
                    const first = state.inHoveredRange ? state.firstInHoveredRange : state.firstInRange;
                    const last = state.inHoveredRange ? state.lastInHoveredRange : state.lastInRange;
                    const bandProps = part(
                      'burni-calendar__band',
                      styles.band,
                      state.inRange && styles.bandIn,
                      (first || column === 0) && styles.bandStart,
                      (last || column === week.length - 1) && styles.bandEnd,
                    );
                    const triggerProps = machinePart(
                      api.getDayTableCellTriggerProps(cell),
                      'burni-calendar__cell',
                      reset.focusRing,
                      styles.cell,
                      state.selectable && !readOnly && styles.cellFree,
                      state.today && styles.cellToday,
                      !state.selectable && styles.cellBarred,
                      state.unavailable && !state.outsideRange && styles.cellUnavailable,
                      selected && styles.cellSelected,
                    );

                    const slotProps = machinePart(api.getDayTableCellProps(cell), 'burni-calendar__slot', styles.slot);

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
  );
};
