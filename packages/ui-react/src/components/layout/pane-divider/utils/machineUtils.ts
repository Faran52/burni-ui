import { machine } from '@zag-js/splitter';
import { isPlainObject } from 'es-toolkit';

interface Point {
  readonly x: number;
}

// The machine leaves its events untyped.
const isPoint = (value: unknown): value is Point => {
  return isPlainObject(value);
};

const { implementations } = machine;
const actions = implementations?.actions;

// Zag 1.49 turns the arrow keys round for rtl, and not the pointer.
export const paneMachine: typeof machine = {
  ...machine,
  implementations: {
    ...implementations,
    actions: {
      ...actions,
      setPointerValue: (params) => {
        const {
          context,
          event,
          prop,
        } = params;
        const point: unknown = event.point;
        const drag = context.get('dragState');
        const turned = prop('dir') === 'rtl' && prop('orientation') === 'horizontal';
        const mirrored = turned && drag !== null && isPoint(point)
          ? {
              ...point,
              x: (2 * drag.initialCursorPosition) - point.x,
            }
          : point;

        actions?.setPointerValue?.({
          ...params,
          event: {
            ...event,
            point: mirrored,
          },
        });
      },
    },
  },
};
