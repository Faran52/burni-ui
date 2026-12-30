import { useMachine } from '@hooks/useMachine.ts';
import * as presence from '@zag-js/presence';
import { normalizeProps } from '@zag-js/react';
import { useState } from 'react';

export interface Presence {
  // Keep it in the DOM. False once the exit has finished.
  readonly mounted: boolean;
  // Mid-exit, so the caller can pick the leaving style rather than the arriving one.
  readonly exiting: boolean;
  readonly setNode: (node: HTMLElement | null) => void;
}

// None of menu, select, combobox or dialog depends on presence: they write `hidden` the instant
// they close, which takes the element out before an exit could run.
export const usePresence = (present: boolean): Presence => {
  const service = useMachine(presence.machine, { present });
  const api = presence.connect(service, normalizeProps);

  // Zag's `send` keeps its identity and this wraps nothing else, so the first one serves for good.
  const [setNode] = useState(() => {
    return api.setNode;
  });

  const surfacePresence = {
    mounted: api.present,
    // `skip` is the first render: a surface that starts open has not arrived, it was always there.
    exiting: !present && api.present && !api.skip,
    setNode,
  };

  return surfacePresence;
};
