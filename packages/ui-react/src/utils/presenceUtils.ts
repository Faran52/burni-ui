import * as presence from '@zag-js/presence';
import { normalizeProps, useMachine } from '@zag-js/react';

export interface Presence {
  // Keep it in the DOM. False once the exit has finished.
  readonly mounted: boolean;
  // Mid-exit, so the caller can pick the leaving style rather than the arriving one.
  readonly exiting: boolean;
  readonly setNode: (node: HTMLElement | null) => void;
}

/**
 * Holds a surface in the DOM long enough for it to leave.
 *
 * None of the machines the kit uses depends on `@zag-js/presence`: menu, select, combobox and
 * dialog all write `hidden` the instant they close, and `display: none` takes the element out
 * before an exit could run. The presence machine is the documented answer, and it completes on
 * `animationend`, which is why every exit here is a CSS animation and not a spring.
 */
export const usePresence = (present: boolean): Presence => {
  const service = useMachine(presence.machine, { present });
  const api = presence.connect(service, normalizeProps);

  return {
    mounted: api.present,
    // `skip` is the first render: a surface that starts open has not arrived, it was always there.
    exiting: !present && api.present && !api.skip,
    setNode: api.setNode,
  };
};
