import { useDirection } from '@components/layout/material/Material.tsx';
import { TOGGLE_CLOCK } from '@utils/animationUtils.ts';
import { compact } from 'es-toolkit';
import {
  type RefObject,
  useLayoutEffect,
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
  readonly tableRef: RefObject<HTMLTableElement | null>;
  readonly titleRef: RefObject<HTMLSpanElement | null>;
}

const TRAVEL = 10;
const NEARER = { scale: '1.04' };
const FURTHER = { scale: '0.96' };

const enter = (elements: readonly (Element | null)[], from: Keyframe): void => {
  compact(elements)
    .forEach((entering) => {
      entering.animate([{
        opacity: 0,
        offset: 0,
        ...from,
      }], TOGGLE_CLOCK);
    });
};

// The cells keep the focus, so nothing is mounted again to be moved.
export const useCalendarTurn = ({
  view,
  title,
  start,
  still,
}: CalendarPlace): CalendarTurn => {
  const tableRef = useRef<HTMLTableElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const ahead = useDirection() === 'rtl' ? -1 : 1;
  const seenRef = useRef({
    view,
    title,
    start,
  });

  useLayoutEffect(() => {
    const { current: before } = seenRef;

    seenRef.current = {
      view,
      title,
      start,
    };

    if (still || reduced || before.title === title) {
      return;
    }

    enter([titleRef.current], {});

    if (before.view === view) {
      const order = start.compare(before.start);
      const way = Math.sign(order) * ahead;
      const offset = String(way * TRAVEL);
      const from = { translate: `${offset}px` };
      const bodies = compact([tableRef.current])
        .flatMap((table) => {
          const sections = [...table.tBodies];

          return sections;
        });

      enter(bodies, from);
    }
    else {
      const out = before.view === 'day' || view === 'year';

      enter([tableRef.current], out ? NEARER : FURTHER);
    }
  });

  const refs: CalendarTurn = {
    tableRef,
    titleRef,
  };

  return refs;
};
