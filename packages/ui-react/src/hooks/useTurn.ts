import { type StyleArg, turn } from '@burni-ui/design';
import { useDirection } from '@components/layout/material/Material.tsx';
import { useState } from 'react';

// How the view at this place comes in. Nothing until it has changed once: a page that opens does not move.
export const useTurn = (place: number): StyleArg => {
  const rtl = useDirection() === 'rtl';
  const [seen, setSeen] = useState({
    place,
    way: 0,
  });

  if (seen.place !== place) {
    setSeen({
      place,
      way: Math.sign(place - seen.place),
    });
  }

  if (seen.way === 0) {
    return null;
  }

  const fromRight = seen.way === 1 !== rtl;

  return fromRight ? turn.fromEnd : turn.fromStart;
};
