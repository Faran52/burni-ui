import {
  dataAttr,
  part,
  reset,
  timePickerListMarker as listMarker,
  timePickerStyles as styles,
} from '@burni-ui/design';
import { useListbox } from '@hooks/useListbox.ts';
import { machinePart } from '@utils/propsUtils.ts';
import { clamp, noop } from 'es-toolkit';
import {
  type FC,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useState,
} from 'react';

import type { ClockColumn } from '../utils/columnUtils.ts';

export interface TimeColumnProps {
  readonly column: ClockColumn;
  readonly label: string;
  readonly onMinutesChange: (minutes: number) => void;
}

// As far as a row stands clear of the fade.
const CLEAR = 24;

export const TimeColumn: FC<TimeColumnProps> = ({
  column,
  label,
  onMinutesChange,
}) => {
  const {
    kind,
    options,
    targets,
    current,
    chosen,
  } = column;
  const place = String(current);
  const marked = chosen ? [place] : [];
  const [list, setList] = useState<HTMLElement | null>(null);

  const api = useListbox({
    options,
    value: marked,
    // The time says which row is current, so the machine's own one would lag behind what is typed.
    highlightedValue: place,
    selectOnHighlight: true,
    typeahead: false,
    scrollToIndexFn: noop,
    onValueChange: ({ value }) => {
      targets
        .filter((_, index) => {
          const row = String(index);

          return value.includes(row);
        })
        .forEach(onMinutesChange);
    },
  });

  const reveal = useEffectEvent((element: HTMLElement, centred: boolean) => {
    const { clientHeight, scrollTop } = element;

    element
      .querySelectorAll<HTMLElement>('[data-current]')
      .forEach(({ offsetTop, offsetHeight }) => {
        const highest = offsetTop - CLEAR;
        const lowest = offsetTop + offsetHeight + CLEAR - clientHeight;
        const middle = (highest + lowest) / 2;

        element.scrollTop = centred ? middle : clamp(scrollTop, lowest, highest);
      });
  });

  // A list in a closed popup has no height, so it gets one whenever it opens, however that is done.
  useEffect(() => {
    if (list === null) {
      return undefined;
    }

    const opening = new ResizeObserver(() => {
      reveal(list, true);
    });

    opening.observe(list);

    return () => {
      opening.disconnect();
    };
  }, [list]);

  useLayoutEffect(() => {
    if (list !== null) {
      reveal(list, false);
    }
  }, [list, current]);

  const labelProps = machinePart(api.getLabelProps(), 'burni-time-columns__label', reset.srOnly);
  const listProps = machinePart(
    api.getContentProps(),
    'burni-time-columns__list',
    listMarker,
    styles.list,
  );

  return (
    <div {...part('burni-time-columns__column', styles.column)} data-kind={kind}>
      <span {...labelProps}>{label}</span>
      <div {...listProps} ref={setList}>
        {options
          .map((item, index) => {
            const isCurrent = index === current;
            const rowProps = machinePart(
              api.getItemProps({ item }),
              'burni-time-columns__row',
              styles.row,
              isCurrent && styles.rowCurrent,
              item.disabled === true && styles.rowBarred,
              isCurrent && chosen && styles.rowChosen,
            );

            return (
              <div
                key={item.value}
                {...rowProps}
                data-current={dataAttr(isCurrent)}
              >
                {item.label}
              </div>
            );
          })}
      </div>
    </div>
  );
};
