import { calendarStyles as styles } from '@burni-ui/design';

import type { Api, DayTableCellProps } from '@zag-js/date-picker';
import type { PropTypes } from '@zag-js/react';

// How a day is drawn in its week, in the month that is shown and in one on its way out.
export const dayLook = (api: Api<PropTypes>, cell: DayTableCellProps, column: number) => {
  const state = api.getDayTableCellState(cell);
  const first = state.inHoveredRange ? state.firstInHoveredRange : state.firstInRange;
  const last = state.inHoveredRange ? state.lastInHoveredRange : state.lastInRange;

  const look = {
    band: [
      styles.band,
      state.inRange && styles.bandIn,
      (first || column === 0) && styles.bandStart,
      (last || column === api.weekDays.length - 1) && styles.bandEnd,
    ],
    day: [
      styles.cell,
      state.selectable && !api.readOnly && styles.cellFree,
      state.today && styles.cellToday,
      !state.selectable && styles.cellBarred,
      state.unavailable && !state.outsideRange && styles.cellUnavailable,
      state.selected && !state.outsideRange && styles.cellSelected,
    ],
  };

  return look;
};
