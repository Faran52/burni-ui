import { TOGGLE_CLOCK } from '@utils/animationUtils.ts';
import {
  type KeyboardEvent,
  type RefCallback,
  useCallback,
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
  readonly figureRef: RefCallback<HTMLInputElement>;
  readonly handlers: FigureHandlers;
}

const TRAVEL = 5;
const STEP_KEYS = ['ArrowUp', 'ArrowDown'];

export const useFigureTurn = ({ value, pressed }: FigurePlace): FigureTurn => {
  const turnRef = useRef<Animation>(undefined);
  const keyedRef = useRef(false);
  const seenRef = useRef(value);
  const reduced = useReducedMotion();

  const figureRef = useCallback((figure: HTMLInputElement) => {
    const way = Math.sign(value - seenRef.current);

    if (!reduced && Math.abs(way) === 1 && (pressed || keyedRef.current)) {
      const offset = String(way * TRAVEL);

      turnRef.current?.cancel();

      // The colour, not the opacity: the caret and the selection stay as they are.
      turnRef.current = figure.animate([{
        color: 'transparent',
        translate: `0 ${offset}px`,
        offset: 0,
      }], TOGGLE_CLOCK);
    }

    return () => {
      seenRef.current = value;
    };
  }, [
    pressed,
    reduced,
    value,
  ]);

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
