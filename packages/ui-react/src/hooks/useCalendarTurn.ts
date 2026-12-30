import { motionCss, toggle as TOGGLE } from '@burni-ui/tokens';
import { useDirection } from '@components/layout/material/Material.tsx';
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

const MS_PER_SECOND = 1000;
const CLOCK: KeyframeAnimationOptions = {
  duration: TOGGLE.duration * MS_PER_SECOND,
  easing: motionCss['motion-pop-ease'],
};
const TRAVEL = 10;
const NEARER = { scale: '1.04' };
const FURTHER = { scale: '0.96' };
const DEPTH: Readonly<Record<DateView, number>> = {
  day: 0,
  month: 1,
  year: 2,
};

const enter = (element: Element | null | undefined, from: Keyframe): void => {
  compact([element])
    .forEach((entering) => {
      entering.animate([{
        opacity: 0,
        offset: 0,
        ...from,
      }], CLOCK);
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

    enter(titleRef.current, {});

    if (before.view === view) {
      const way = start.compare(before.start) > 0 ? ahead : -ahead;
      const offset = String(way * TRAVEL);
      const from = { translate: `${offset}px` };

      enter(tableRef.current?.tBodies[0], from);
    }
    else {
      const out = DEPTH[view] > DEPTH[before.view];

      enter(tableRef.current, out ? NEARER : FURTHER);
    }
  });

  const refs: CalendarTurn = {
    tableRef,
    titleRef,
  };

  return refs;
};
