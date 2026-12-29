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
  | 'setValue'
  | 'value'>;
  readonly value: DateValue | null;
  readonly onValueChange: (value: DateValue | null) => void;
}

const keyOf = (date: DateValue | null | undefined): string => {
  return date?.toString() ?? '';
};

// Null while a segment is empty, undefined while a typed one has yet to reach the machine's value.
const drawnDate = (api: DateDraftOptions['api']): DateValue | null | undefined => {
  const [display] = api.displayValues;
  const [date] = api.value;
  const drawn = [
    display?.year,
    display?.month,
    display?.day,
  ];

  if (drawn.includes(null)) {
    return null;
  }

  return isEqual(drawn, [
    date?.year,
    date?.month,
    date?.day,
  ])
    ? date
    : undefined;
};

// Zag 1.49 keeps its last date while a segment is empty, and draws a date its owner refused, so it holds a draft.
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
    const moved = heldRef.current !== kept;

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
