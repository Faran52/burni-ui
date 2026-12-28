import { part } from '@linteljs/design';
import { mergeProps } from '@zag-js/react';

import type { StyleArg } from '@linteljs/design';

// Taken from `mergeProps` rather than restated, so the loose shape stays Zag's declaration and
// this file writes no `any` of its own.
type MachineProps = NonNullable<Parameters<typeof mergeProps>[0]>;

// A bare spread is last-wins per key: it drops the className or the style the machine wrote.
export const machinePart = (
  machine: MachineProps,
  name: string,
  ...styles: readonly StyleArg[]
): MachineProps => {
  return mergeProps(machine, { ...part(name, ...styles) });
};
