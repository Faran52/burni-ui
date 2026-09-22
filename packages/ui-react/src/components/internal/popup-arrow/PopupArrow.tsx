import { surface } from '@linteljs/ui';

import { machinePart } from '@utils/propsUtils.ts';

import type { mergeProps } from '@zag-js/react';
import type { FC } from 'react';

type MachineProps = NonNullable<Parameters<typeof mergeProps>[0]>;

export interface PopupArrowProps {
  readonly arrow: MachineProps;
  readonly tip: MachineProps;
  readonly flat: boolean;
}

// Also where popper measures from, so `--transform-origin` lands on the trigger.
export const PopupArrow: FC<PopupArrowProps> = ({
  arrow,
  tip,
  flat,
}) => {
  return (
    <div
      {...machinePart(
        arrow,
        'lnt-popup__arrow',
        surface.arrow,
        flat && surface.arrowFlat,
      )}
    >
      <div {...machinePart(tip, 'lnt-popup__arrow-tip', surface.arrowTip, flat && surface.arrowTipFlat)} />
    </div>
  );
};
