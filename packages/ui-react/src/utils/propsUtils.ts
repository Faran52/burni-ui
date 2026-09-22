import { part } from '@linteljs/ui';
import { mergeProps } from '@zag-js/react';

import type { StyleArg } from '@linteljs/ui';

// Taken from `mergeProps` rather than restated, so the loose shape stays Zag's declaration and
// this file writes no `any` of its own.
type MachineProps = NonNullable<Parameters<typeof mergeProps>[0]>;

/**
 * A machine's props and the kit's part, merged rather than spread over each other.
 *
 * A plain JSX spread is last-wins per key, so `{...api.getX()} {...part(…)}` deletes whatever the
 * machine put in `className` and `style`. That is not hypothetical: a radio-group indicator's
 * style is its position, and a collapsible's content style carries the measured height. It
 * survives today only because `stylex.props` emits `style` for dynamic styles alone and the kit
 * has one. `mergeProps` concatenates classes and merges styles, which is what this needs.
 */
export const machinePart = (
  machine: MachineProps,
  name: string,
  ...styles: readonly StyleArg[]
): MachineProps => {
  return mergeProps(machine, { ...part(name, ...styles) });
};
