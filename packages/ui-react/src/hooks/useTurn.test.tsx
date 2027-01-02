import { turn } from '@burni-ui/design';
import { Material } from '@components/layout/material/Material.tsx';
import { renderHook } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { useTurn } from './useTurn.ts';

import type { FC, PropsWithChildren } from 'react';

const Mirrored: FC<PropsWithChildren> = ({ children }) => {
  return <Material dir="rtl">{children}</Material>;
};

const turnsThrough = (places: readonly number[], wrapper?: FC<PropsWithChildren>): unknown[] => {
  const [first = 0, ...others] = places;
  const { result, rerender } = renderHook(useTurn, {
    initialProps: first,
    ...(wrapper && { wrapper }),
  });
  const turns: unknown[] = [result.current];

  for (const place of others) {
    rerender(place);
    turns.push(result.current);
  }

  return turns;
};

describe('useTurn', () => {
  it('comes in from the side the place lies on, and stands still until it changes', () => {
    const turns = turnsThrough([
      5,
      5,
      6,
      6,
      4,
    ]);

    expect(turns).toEqual([
      null,
      null,
      turn.fromEnd,
      turn.fromEnd,
      turn.fromStart,
    ]);
  });

  it('is mirrored right to left', () => {
    const turns = turnsThrough([
      5,
      6,
      4,
    ], Mirrored);

    expect(turns).toEqual([
      null,
      turn.fromStart,
      turn.fromEnd,
    ]);
  });
});
