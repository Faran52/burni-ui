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
  | 'focused'
  | 'getSegments'
  | 'setValue'
  | 'value'>;
  readonly value: DateValue | null;
  readonly onValueChange: (value: DateValue | null) => void;
}

// Null while a segment is empty, undefined while they hold another date than the machine.
const drawnDate = (api: DateDraftOptions['api']): DateValue | null | undefined => {
  const segments = api.getSegments();

  const empty = segments
    .some((segment) => {
      return segment.isPlaceholder;
    });

  if (empty) {
    return null;
  }

  return api.value
    .find(({ day }) => {
      // A 31 typed in February is printed as the 28 of the machine, and comes back with the next month.
      return segments
        .every(({ type, value }) => {
          return type !== 'day' || value === day;
        });
    });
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
  const kept = String(value);
  const heldRef = useRef(kept);
  // What the owner was last told, undefined while the segments are being redrawn.
  const toldRef = useRef<string | undefined>(kept);

  const redraw = (): void => {
    toldRef.current = undefined;

    // The machine ignores the date it already has, so that one is cleared first.
    if (value === null || String(api.value[0]) === kept) {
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

    if (drawn !== undefined && String(drawn) === kept) {
      toldRef.current = kept;

      return;
    }

    if (moved || toldRef.current === undefined) {
      // What was sent is still on its way to the segments.
      const arriving = !moved && String(api.value[0]) === kept;

      if (!arriving) {
        redraw();
      }

      return;
    }

    if (drawn !== undefined && toldRef.current !== String(drawn)) {
      toldRef.current = String(drawn);
      onValueChange(drawn);
      askAgain();

      return;
    }

    // A date on its way from the machine to the segments is not a refused one.
    const refused = drawn !== undefined || String(api.value[0]) === kept;

    if (!api.focused && refused) {
      redraw();
    }
  });

  useEffect(() => {
    settle();
  });
};
