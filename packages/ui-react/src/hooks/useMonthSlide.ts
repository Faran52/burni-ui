import { useDirection } from '@components/layout/material/Material.tsx';
import {
  ARRIVING_OPACITY,
  LEAVING_CLOCK,
  TRAVEL_CLOCK,
} from '@utils/animationUtils.ts';
import { noop } from 'es-toolkit';
import {
  type RefCallback,
  useCallback,
  useRef,
  useState,
} from 'react';

import { useReducedMotion } from './useReducedMotion.ts';

import type { DateValue } from '@zag-js/date-picker';

export interface MonthSlide {
  // The first day of the month on its way out.
  readonly last: DateValue | null;
  readonly bodyRef: RefCallback<HTMLTableSectionElement>;
  readonly lastBodyRef: RefCallback<HTMLTableSectionElement>;
}

interface Turn {
  readonly start: DateValue;
  readonly last: DateValue | null;
  // Where the month comes in from: 1 is the right, and 0 when it is simply there.
  readonly side: number;
}

const TRAVEL = 72;
// Where a month stands that is not on its way.
const REST = {
  x: 0,
  opacity: 1,
};

const px = (value: number): string => {
  return `${String(value)}px`;
};

// Slides a month out with the next one behind it. A turn in the middle of another sets out from there.
export const useMonthSlide = (start: DateValue, still: boolean): MonthSlide => {
  const reduced = useReducedMotion();
  const rtl = useDirection() === 'rtl';
  const [turn, setTurn] = useState<Turn>({
    start,
    last: null,
    side: 0,
  });
  const placeRef = useRef(REST);

  const order = start.compare(turn.start);

  if (order !== 0) {
    const moves = !still && !reduced;
    const side = Math.sign(order);
    const from = rtl ? -side : side;

    setTurn({
      start,
      last: moves ? turn.start : null,
      side: moves ? from : 0,
    });
  }

  const bodyRef = useCallback((body: HTMLTableSectionElement) => {
    const { side } = turn;

    if (side === 0) {
      placeRef.current = REST;

      return noop;
    }

    const from = placeRef.current.x + (side * TRAVEL);

    body.animate({
      opacity: ARRIVING_OPACITY,
      translate: [px(from), '0px'],
    }, TRAVEL_CLOCK);

    return () => {
      const { translate, opacity } = getComputedStyle(body);

      const x = Number.parseFloat(translate);

      placeRef.current = {
        x: Number.isNaN(x) ? 0 : x,
        opacity: Number(opacity),
      };
    };
  }, [turn]);

  const lastBodyRef = useCallback((body: HTMLTableSectionElement) => {
    const { x, opacity } = placeRef.current;
    const leaving = body.animate({
      opacity: [
        opacity,
        0,
        0,
      ],
      translate: [px(x), px(-turn.side * TRAVEL)],
    }, LEAVING_CLOCK);

    const gone = (): void => {
      setTurn({
        start: turn.start,
        last: null,
        side: 0,
      });
    };

    leaving.addEventListener('finish', gone);

    return () => {
      leaving.removeEventListener('finish', gone);
    };
  }, [turn]);

  const slide: MonthSlide = {
    last: turn.last,
    bodyRef,
    lastBodyRef,
  };

  return slide;
};
