import { useEffect, useEffectEvent } from 'react';

import type { Placement, PositioningOptions } from '@zag-js/popover';

export interface Repositionable {
  readonly open: boolean;
  readonly reposition: (options?: Partial<PositioningOptions>) => void;
}

// Zag reads positioning once, on open, so a placement changed while open has to be handed over.
export const useReposition = (api: Repositionable, placement: Placement): void => {
  const reposition = useEffectEvent(() => {
    if (api.open) {
      api.reposition({ placement });
    }
  });

  useEffect(() => {
    reposition();
  }, [placement]);
};
