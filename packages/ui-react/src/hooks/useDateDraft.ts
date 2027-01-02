import { isEqual } from 'es-toolkit';
import {
  useEffect,
  useEffectEvent,
  useReducer,
  useRef,
} from 'react';

import type { DateValue } from '@internationalized/date';
import type { Api } from '@zag-js/date-input';

export interface DateDraftOptions {
  readonly api: Pick<Api, 'clearValue'
  | 'displayValues'
  | 'focused'
  | 'getSegments'
  | 'setValue'
  | 'value'>;
  readonly value: DateValue | null;
  readonly onValueChange: (value: DateValue | null) => void;
}

const keyOf = (date: DateValue | null | undefined): string => {
  return date?.toString() ?? '';
};

const clockOf = (date: DateValue | undefined): readonly number[] => {
  if (date === undefined || !('hour' in date)) {
    return [];
  }

  const { hour, minute } = date;

  const clock = [hour, minute];

  return clock;
};

// Null while a segment is empty, undefined while a typed one has yet to reach the machine's value.
const drawnDate = (api: DateDraftOptions['api']): DateValue | null | undefined => {
  const [display] = api.displayValues;
  const [date] = api.value;
  const empty = api
    .getSegments()
    .some((segment) => {
      return segment.isPlaceholder;
    });

  if (empty) {
    return null;
  }

  // A time on its own draws no day, and one that was emptied has none to compare.
  const drawn = [
    display?.year ?? date?.year,
    display?.month ?? date?.month,
    display?.day ?? date?.day,
    ...clockOf(date && display?.toValue(date)),
  ];

  return isEqual(drawn, [
    date?.year,
    date?.month,
    date?.day,
    ...clockOf(date),
  ])
    ? date
    : undefined;
};

// Zag 1.50 keeps its last date while a segment is empty, and draws a date its owner refused, so it holds a draft.
export const useDateDraft = ({
  api,
  value,
  onValueChange,
}: DateDraftOptions): void => {
  const [, askAgain] = useReducer((count: number) => {
    return count + 1;
  }, 0);
  const kept = keyOf(value);
  const heldRef = useRef(kept);
  const toldRef = useRef(kept);
  const redrawingRef = useRef(false);

  const redraw = (): void => {
    redrawingRef.current = true;

    // The machine ignores the date it already has, so that one is cleared first.
    if (value === null || keyOf(api.value[0]) === kept) {
      api.clearValue();
    }
    else {
      api.setValue([value]);
    }
  };

  const settle = useEffectEvent(() => {
    const drawn = drawnDate(api);
    // An owner that only took what it was told has not moved, and the next press may be drawn by then.
    const moved = heldRef.current !== kept && toldRef.current !== kept;

    heldRef.current = kept;

    if (drawn !== undefined && keyOf(drawn) === kept) {
      toldRef.current = kept;
      redrawingRef.current = false;

      return;
    }

    if (moved || redrawingRef.current) {
      // What was sent is still on its way to the segments.
      const arriving = !moved && keyOf(api.value[0]) === kept;

      if (!arriving) {
        redraw();
      }

      return;
    }

    if (drawn !== undefined && toldRef.current !== keyOf(drawn)) {
      toldRef.current = keyOf(drawn);
      onValueChange(drawn);
      askAgain();

      return;
    }

    // A date on its way from the machine to the segments is not a refused one.
    const refused = drawn !== undefined || keyOf(api.value[0]) === kept;

    if (!api.focused && refused) {
      redraw();
    }
  });

  useEffect(() => {
    settle();
  });
};
