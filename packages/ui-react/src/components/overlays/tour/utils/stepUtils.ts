import type { StepDetails } from '@zag-js/tour';
import type { TourStep } from '../Tour.tsx';

// Zag 1.49 waits for a missing target with the tour hidden and then ends it, so each step looks
// for its own as it is shown and stands in the middle without one.
export const toMachineStep = ({
  id,
  title,
  detail,
  target,
  placement,
}: TourStep): StepDetails => {
  const machineStep: StepDetails = {
    id,
    title,
    description: detail,
    type: 'dialog',
    target,
    effect: ({ show, update }) => {
      const found = (target?.() ?? null) !== null;

      update({
        type: found ? 'tooltip' : 'dialog',
        target: found ? target : undefined,
        placement: found ? placement : 'center',
      });

      show();
    },
  };

  return machineStep;
};
