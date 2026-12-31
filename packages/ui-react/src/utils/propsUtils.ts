import {
  ariaAttr,
  part,
  type StyleArg,
} from '@burni-ui/design';
import { mergeProps } from '@zag-js/react';

// Taken from `mergeProps` rather than restated, so the loose shape stays Zag's declaration and
// this file writes no `any` of its own.
type MachineProps = NonNullable<Parameters<typeof mergeProps>[0]>;

// Where Zag's content is a scroller inside the panel, Zag takes the level off it and finds none.
export const raisedPositioner = (positioner: MachineProps): MachineProps => {
  return mergeProps(positioner, { style: { zIndex: 60 } });
};

// A bare spread is last-wins per key: it drops the className or the style the machine wrote.
export const machinePart = (
  machine: MachineProps,
  name: string,
  ...styles: readonly StyleArg[]
): MachineProps => {
  return mergeProps(machine, { ...part(name, ...styles) });
};

// For a part that is out of sight but keeps its layout. Tailwind's base styles force `display: none`
// on whatever is marked `hidden`, and a panel without a box has nothing to open from.
export const keptInLayout = ({ hidden, ...machine }: MachineProps): MachineProps => {
  const props: MachineProps = {
    ...machine,
    'aria-hidden': ariaAttr(hidden === true),
  };

  return props;
};
