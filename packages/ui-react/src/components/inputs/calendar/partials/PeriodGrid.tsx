import {
  calendarStyles as styles,
  reset,
} from '@burni-ui/design';
import { machinePart } from '@utils/propsUtils.ts';

import type { Api } from '@zag-js/date-picker';
import type { PropTypes } from '@zag-js/react';
import type { FC, Ref } from 'react';

export interface PeriodGridProps {
  readonly api: Api<PropTypes>;
  readonly label: string;
  readonly tableRef: Ref<HTMLTableElement>;
  readonly view: 'month' | 'year';
}

const COLUMNS = 4;

// The months of a year, or the years of a decade.
export const PeriodGrid: FC<PeriodGridProps> = ({
  api,
  label,
  view,
  tableRef,
}) => {
  const months = view === 'month';
  const rows = months
    ? api.getMonthsGrid({
        columns: COLUMNS,
        format: 'short',
      })
    : api.getYearsGrid({ columns: COLUMNS });
  const getState = months ? api.getMonthTableCellState : api.getYearTableCellState;
  const getSlotProps = months ? api.getMonthTableCellProps : api.getYearTableCellProps;
  const getTriggerProps = months ? api.getMonthTableCellTriggerProps : api.getYearTableCellTriggerProps;
  const table = {
    view,
    columns: COLUMNS,
  };
  const tableProps = machinePart(api.getTableProps(table), 'burni-calendar__table', styles.table);

  return (
    <table
      {...tableProps}
      ref={tableRef}
      aria-label={label}
    >
      <tbody {...api.getTableBodyProps({ view })}>
        {rows
          .map((row) => {
            return (
              <tr key={row[0]?.value} {...api.getTableRowProps({ view })}>
                {row
                  .map(({
                    value,
                    label: name,
                    disabled: barred,
                  }) => {
                    const cell = {
                      value,
                      disabled: api.disabled || barred,
                    };
                    const state = getState(cell);
                    const triggerProps = machinePart(
                      getTriggerProps(cell),
                      'burni-calendar__cell',
                      reset.focusRing,
                      styles.cell,
                      state.selectable && styles.cellFree,
                      !state.selectable && styles.cellBarred,
                      state.selected && styles.cellSelected,
                    );

                    const slotProps = machinePart(
                      getSlotProps(cell),
                      'burni-calendar__slot',
                      styles.slot,
                      styles.slotPeriod,
                    );

                    return (
                      <td key={value} {...slotProps}>
                        <div {...triggerProps}>{name}</div>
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
