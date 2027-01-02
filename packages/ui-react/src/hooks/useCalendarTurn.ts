import { useDirection } from '@components/layout/material/Material.tsx';
import { TOGGLE_CLOCK } from '@utils/animationUtils.ts';
import {
  type RefCallback,
  useRef,
} from 'react';

import { useReducedMotion } from './useReducedMotion.ts';

import type { DateValue, DateView } from '@zag-js/date-picker';

export interface CalendarPlace {
  readonly view: DateView;
  // Names the month, the year or the decade that is shown.
  readonly title: string;
  readonly start: DateValue;
  readonly still: boolean;
}

export interface CalendarTurn {
  readonly tableRef: RefCallback<HTMLTableElement>;
  readonly titleRef: RefCallback<HTMLSpanElement>;
}

const TRAVEL = 10;
const NEARER = { scale: '1.04' };
const FURTHER = { scale: '0.96' };

// The cells keep the focus, so nothing is mounted again to be moved.
export const useCalendarTurn = ({
  view,
  title,
  start,
  still,
}: CalendarPlace): CalendarTurn => {
  const reduced = useReducedMotion();
  const ahead = useDirection() === 'rtl' ? -TRAVEL : TRAVEL;
  const seenRef = useRef({
    view,
    title,
    start,
  });

  const enter = (element: HTMLElement, from: Keyframe): void => {
    if (!still && !reduced && seenRef.current.title !== title) {
      element.animate([{
        opacity: 0,
        offset: 0,
        ...from,
      }], TOGGLE_CLOCK);
    }
  };

  const leave = (): void => {
    seenRef.current = {
      view,
      title,
      start,
    };
  };

  const turn: CalendarTurn = {
    titleRef: (name: HTMLSpanElement) => {
      enter(name, {});

      return leave;
    },
    tableRef: (table: HTMLTableElement) => {
      const { current: before } = seenRef;

      // The days slide on their own.
      if (before.view === view && view !== 'day') {
        const order = start.compare(before.start);
        const offset = String(Math.sign(order) * ahead);

        for (const body of table.tBodies) {
          enter(body, { translate: `${offset}px` });
        }
      }
      else if (before.view !== view) {
        const out = before.view === 'day' || view === 'year';

        enter(table, out ? NEARER : FURTHER);
      }

      return leave;
    },
  };

  return turn;
};
