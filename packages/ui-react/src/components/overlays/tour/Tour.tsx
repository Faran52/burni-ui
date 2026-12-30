import {
  cx,
  dialogStyles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  surface,
  tourStyles as styles,
} from '@burni-ui/design';
import { useBend } from '@hooks/useBend.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { useStepTravel } from '@hooks/useStepTravel.ts';
import { portalToBody } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';
import { mergeProps, normalizeProps } from '@zag-js/react';
import * as tour from '@zag-js/tour';
import { omit } from 'es-toolkit';
import {
  type FC,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { Button } from '../../general/button/Button.tsx';
import { useDirection, useMaterialTier } from '../../layout/material/Material.tsx';

import { TourWords } from './partials/TourWords.tsx';
import { toMachineStep } from './utils/stepUtils.ts';

import type { Props as MachineProps, StepPlacement } from '@zag-js/tour';

type Reshaped
  = | 'id'
    | 'dir'
    | 'ids'
    | 'steps'
    | 'stepId'
    | 'onStepsChange'
    | 'onStatusChange'
    | 'targetTimeout'
    | 'translations';

export interface TourStep {
  readonly id: string;
  readonly title: string;
  readonly detail: ReactNode;
  // What the step points at. A step without one, or whose target is not on the page, stands in the middle.
  readonly target?: (() => HTMLElement | null)
    | undefined;
  readonly placement?: StepPlacement | undefined;
}

export interface TourProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  // The words follow a change at once, the list and the targets from the next step on.
  readonly steps: readonly TourStep[];
  // Controlled. Nothing inside owns it.
  readonly open: boolean;
  // Finished, skipped or dismissed.
  readonly onClose: () => void;
  readonly previousLabel?: string | undefined;
  readonly nextLabel?: string | undefined;
  readonly skipLabel?: string | undefined;
  readonly doneLabel?: string | undefined;
  readonly progressLabel?: ((current: number, total: number) => string)
    | undefined;
  readonly className?: string | undefined;
}

const SPOTLIGHT_OFFSET = {
  x: 6,
  y: 6,
};

const progressOf = (current: number, total: number): string => {
  return `${String(current)} of ${String(total)}`;
};

export const Tour: FC<TourProps> = ({
  steps,
  open,
  onClose,
  spotlightOffset = SPOTLIGHT_OFFSET,
  spotlightRadius = 9,
  closeOnEscape = true,
  closeOnInteractOutside = false,
  keyboardNavigation = true,
  preventInteraction = false,
  previousLabel = 'Back',
  nextLabel = 'Next',
  skipLabel = 'Skip',
  doneLabel = 'Done',
  progressLabel = progressOf,
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  // The step an owner that would not close goes back to.
  const resumeRef = useRef<string | null>(null);
  const [panel, setPanel] = useState<HTMLElement | null>(null);

  const rtl = useDirection() === 'rtl';
  const [machineProps, elementProps] = tour.splitProps(rest);
  const { onStepChange } = machineProps;

  const service = useMachine(tour.machine, {
    ...omit(machineProps, ['targetTimeout']),
    id,
    ids: elementId === undefined ? {} : { content: elementId },
    spotlightOffset,
    spotlightRadius,
    closeOnEscape,
    closeOnInteractOutside,
    keyboardNavigation,
    preventInteraction,
    onStepChange: (details) => {
      look();
      onStepChange?.(details);
    },
    onStatusChange: ({ status, stepId }) => {
      // The last step reports `completed` as well, after `dismissed`.
      if (open && (status === 'dismissed' || status === 'skipped')) {
        resumeRef.current = stepId;
        onClose();
      }
    },
  });

  const api = tour.connect(service, normalizeProps);
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);
  const bend = useBend(setPanel);
  const stepId = api.step?.id;
  const step = steps
    .find((candidate) => {
      return candidate.id === stepId;
    });
  const pointing = api.step?.type === 'tooltip';
  const {
    scrimRef,
    lightRef,
    look,
  } = useStepTravel({
    card: panel,
    stepId,
    pointing,
    placed: service.context.get('floatingOffset') !== null,
  }, spotlightRadius);

  // Zag 1.49 has no controlled `open`: it is started and dismissed.
  const follow = useEffectEvent(() => {
    if (open && !api.open) {
      const machineSteps = steps.map(toMachineStep);

      api.setSteps(machineSteps);

      service.send({
        type: 'START',
        value: resumeRef.current,
      });
    }

    if (!open) {
      resumeRef.current = null;
      service.send({ type: 'DISMISS' });
    }
  });

  // A step whose target was missing has lost it, and looks for it again on the next visit.
  const rearm = useEffectEvent(() => {
    const machineSteps = steps
      .map((candidate) => {
        return candidate.id === api.step?.id ? api.step : toMachineStep(candidate);
      });

    api.setSteps(machineSteps);
  });

  // Zag 1.49 gives the focus back when it closes, and not when it is taken off the page.
  const giveBack = useEffectEvent(() => {
    service.refs
      .get('restoreFocusEl')
      ?.focus({ preventScroll: true });
  });

  useEffect(() => {
    return () => {
      giveBack();
    };
  }, []);

  useEffect(() => {
    rearm();
  }, [stepId]);

  // A frame later, when the last close has given the focus back and the owner has answered it.
  useEffect(() => {
    const frame = requestAnimationFrame(follow);

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [open, api.open]);

  useEffect(() => {
    setNode(panel);
  }, [panel, setNode]);

  // Zag 1.49 gives the focus to the first button, or leaves it on a target that had it.
  useLayoutEffect(() => {
    if (panel?.contains(document.activeElement) === false) {
      panel.focus({ preventScroll: true });
    }
  }, [panel, stepId]);

  if (!(api.open || mounted) || step === undefined) {
    return null;
  }

  // Zag 1.49 sizes the backdrop to one screen, which ends part way down a scrolled page.
  const pageProps = pointing ? { style: { height: `${String(service.context.get('boundarySize').height)}px` } } : {};
  const backdropProps = mergeProps(api.getBackdropProps(), pageProps);
  const scrimProps = machinePart(
    backdropProps,
    'burni-tour__scrim',
    styles.scrim,
    exiting ? surface.fadeGone : dialogStyles.dimming,
    exiting ? dialogStyles.leaving : dialogStyles.arriving,
  );
  const spotlightProps = machinePart(
    api.getSpotlightProps(),
    'burni-tour__spotlight',
    styles.spotlight,
    exiting ? surface.fadeGone : styles.lighting,
    exiting ? dialogStyles.leaving : dialogStyles.arriving,
  );
  const positionerProps = machinePart(
    api.getPositionerProps(),
    'burni-tour__positioner',
    styles.positioner,
    !pointing && styles.centred,
  );
  const contentProps = machinePart(
    api.getContentProps(),
    cx('burni-tour', className),
    reset.focusRing,
    surface.glass,
    flat && surface.flat,
    exiting ? surface.slabGone : surface.slab,
    exiting && surface.leaving,
    exiting ? dialogStyles.leaving : dialogStyles.arriving,
    styles.root,
  );
  const progressProps = machinePart(api.getProgressTextProps(), 'burni-tour__progress', styles.progress);
  const fillStyle = { scale: `${String((api.stepIndex + 1) / api.totalSteps)} 1` };
  const skipProps = api.getActionTriggerProps({
    action: {
      label: skipLabel,
      action: 'skip',
    },
  });
  const backProps = api.getActionTriggerProps({
    action: {
      label: previousLabel,
      action: 'prev',
    },
  });
  const forwardLabel = api.lastStep ? doneLabel : nextLabel;
  const forwardProps = api.getActionTriggerProps({
    action: {
      label: forwardLabel,
      action: api.lastStep ? 'dismiss' : 'next',
    },
  });

  return portalToBody(
    <>
      <div
        ref={scrimRef}
        {...scrimProps}
        hidden={false}
      />
      {pointing && (
        <div
          ref={lightRef}
          {...spotlightProps}
          hidden={false}
        />
      )}
      <div {...positionerProps}>
        <div
          ref={bend}
          {...passthrough(elementProps)}
          {...contentProps}
          hidden={false}
        >
          <TourWords
            step={step}
            place={api.stepIndex}
            titleProps={api.getTitleProps()}
            detailProps={api.getDescriptionProps()}
          />
          {api.totalSteps > 1 && (
            <div {...part('burni-tour__track', styles.track)}>
              <div {...part('burni-tour__fill', styles.fill, rtl && styles.fillRtl)} style={fillStyle} />
            </div>
          )}
          <div {...part('burni-tour__foot', styles.foot)}>
            <span {...progressProps}>{progressLabel(api.stepIndex + 1, api.totalSteps)}</span>
            {!api.lastStep && (
              <Button
                size="sm"
                variant="ghost"
                control={skipProps}
              >
                {skipLabel}
              </Button>
            )}
            {!api.firstStep && (
              <Button size="sm" control={backProps}>{previousLabel}</Button>
            )}
            <Button
              size="sm"
              variant="primary"
              control={forwardProps}
            >
              {forwardLabel}
            </Button>
          </div>
        </div>
      </div>
    </>,
  );
};
