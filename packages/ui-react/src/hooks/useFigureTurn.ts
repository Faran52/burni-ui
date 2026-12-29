import { motionCss, toggle as TOGGLE } from '@burni-ui/tokens';
import {
  type KeyboardEvent,
  type RefObject,
  useLayoutEffect,
  useRef,
} from 'react';

import { useReducedMotion } from './useReducedMotion.ts';

export interface FigurePlace {
  readonly value: number;
  // Held for its first step alone, not for the run that a longer hold starts.
  readonly pressed: boolean;
}

interface FigureHandlers {
  readonly onKeyDown: (event: KeyboardEvent) => void;
  readonly onKeyUp: () => void;
}

export interface FigureTurn {
  readonly figureRef: RefObject<HTMLInputElement | null>;
  readonly handlers: FigureHandlers;
}

const MS_PER_SECOND = 1000;
const CLOCK: KeyframeAnimationOptions = {
  duration: TOGGLE.duration * MS_PER_SECOND,
  easing: motionCss['motion-pop-ease'],
};
const TRAVEL = 5;
const STEP_KEYS = ['ArrowUp', 'ArrowDown'];

export const useFigureTurn = ({ value, pressed }: FigurePlace): FigureTurn => {
  const figureRef = useRef<HTMLInputElement>(null);
  const turnRef = useRef<Animation>(undefined);
  const keyedRef = useRef(false);
  const seenRef = useRef(value);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const way = Math.sign(value - seenRef.current);

    seenRef.current = value;

    if (reduced || Math.abs(way) !== 1 || !(pressed || keyedRef.current)) {
      return;
    }

    const offset = String(way * TRAVEL);

    turnRef.current?.cancel();

    // The colour, not the opacity: the caret and the selection stay as they are.
    turnRef.current = figureRef.current?.animate([{
      color: 'transparent',
      translate: `0 ${offset}px`,
      offset: 0,
    }], CLOCK);
  });

  const turn: FigureTurn = {
    figureRef,
    handlers: {
      onKeyDown: ({ key, repeat }) => {
        keyedRef.current = !repeat && STEP_KEYS.includes(key);
      },
      onKeyUp: () => {
        keyedRef.current = false;
      },
    },
  };

  return turn;
};
