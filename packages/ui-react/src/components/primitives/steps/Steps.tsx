import { useMachine } from '@hooks/useMachine.ts';
import { Icon } from '@internal';
import {
  cx,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  stepsStyles as styles,
} from '@linteljs/design';
import { machinePart } from '@utils/propsUtils.ts';
import { mergeProps, normalizeProps } from '@zag-js/react';
import * as steps from '@zag-js/steps';
import { omit } from 'es-toolkit';
import {
  type FC,
  type ReactNode,
  useId,
} from 'react';

import { Button } from '../button/Button.tsx';

import type { StepInvalidDetails } from '@zag-js/steps';

export interface Step {
  readonly title: string;
  readonly note?: string | undefined;
  readonly content?: ReactNode;
}

export interface StepsProps extends PassthroughProps {
  readonly steps: readonly Step[];
  // Controlled. Leave it off and `defaultStep` starts the machine, which then owns it.
  readonly step?: number | undefined;
  readonly defaultStep?: number | undefined;
  readonly onStepChange?: ((step: number) => void)
    | undefined;
  readonly onStepComplete?: (() => void)
    | undefined;
  // Linear means the steps are taken in order: a later trigger is not a shortcut.
  readonly linear?: boolean | undefined;
  readonly orientation?: 'horizontal' | 'vertical' | undefined;
  readonly isStepValid?: ((index: number) => boolean)
    | undefined;
  readonly isStepSkippable?: ((index: number) => boolean)
    | undefined;
  readonly onStepInvalid?: ((details: StepInvalidDetails) => void)
    | undefined;
  readonly prevLabel?: string | undefined;
  readonly nextLabel?: string | undefined;
  readonly className?: string | undefined;
}

export const Steps: FC<StepsProps> = ({
  steps: items,
  step,
  defaultStep,
  onStepChange,
  onStepComplete,
  linear = false,
  orientation = 'horizontal',
  isStepValid,
  isStepSkippable,
  onStepInvalid,
  prevLabel = 'Back',
  nextLabel = 'Next',
  className,
  ...rest
}) => {
  const id = useId();
  const vertical = orientation === 'vertical';

  const service = useMachine(steps.machine, {
    id,
    step,
    defaultStep,
    count: items.length,
    linear,
    orientation,
    isStepValid,
    isStepSkippable,
    onStepInvalid,
    onStepComplete,
    onStepChange: (details) => {
      onStepChange?.(details.step);
    },
  });

  const api = steps.connect(service, normalizeProps);

  const rootProps = machinePart(api.getRootProps(), cx('ljd-steps', className), styles.root);
  const listProps = machinePart(
    api.getListProps(),
    'ljd-steps__list',
    styles.list,
    vertical && styles.listVertical,
  );

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      <div
        {...listProps}
      >
        {items
          .map((item, index) => {
            const state = api.getItemState({ index });

            const itemPartProps = omit(api.getItemProps({ index }), ['aria-current']);
            const triggerMergedProps = mergeProps(
              api.getTriggerProps({ index }),
              { 'aria-current': state.current ? 'step' : undefined },
            );
            const indicatorProps = machinePart(
              api.getIndicatorProps({ index }),
              'ljd-steps__mark',
              styles.mark,
              state.current && styles.markCurrent,
              state.completed && styles.markComplete,
            );
            const separatorProps = machinePart(
              api.getSeparatorProps({ index }),
              'ljd-steps__separator',
              styles.separator,
              vertical && styles.separatorVertical,
              state.completed && styles.separatorComplete,
            );

            return (
              <div
                key={item.title}
                {...machinePart(
                  // Zag 1.49 puts `aria-current` here, exposing a child of the tablist that is not a tab.
                  itemPartProps,
                  'ljd-steps__item',
                  styles.item,
                  vertical && styles.itemVertical,
                  !vertical && !state.last && styles.itemStretched,
                )}
              >
                <button
                  type="button"
                  {...machinePart(
                    triggerMergedProps,
                    'ljd-steps__trigger',
                    reset.bareButton,
                    reset.focusRing,
                    styles.trigger,
                    linear && styles.triggerLinear,
                  )}
                >
                  <span
                    {...indicatorProps}
                  >
                    {state.completed ? <Icon name="check" size={12} /> : index + 1}
                  </span>
                  <span {...part('ljd-steps__text', styles.text)}>
                    <span {...part('ljd-steps__title', styles.title, state.current && styles.titleCurrent)}>
                      {item.title}
                    </span>
                    {item.note !== undefined && (
                      <span {...part('ljd-steps__note', styles.note)}>{item.note}</span>
                    )}
                  </span>
                </button>
                {!state.last && (
                  <span
                    {...separatorProps}
                  />
                )}
              </div>
            );
          })}
      </div>

      {items
        .map((item, index) => {
          const contentProps = machinePart(api.getContentProps({ index }), 'ljd-steps__panel', styles.panel);

          return (
            <div
              key={item.title}
              {...contentProps}
            >
              {item.content}
            </div>
          );
        })}

      <div {...part('ljd-steps__nav', styles.nav)}>
        <Button
          variant="ghost"
          control={api.getPrevTriggerProps()}
          style={api.hasPrevStep ? undefined : styles.spent}
        >
          {prevLabel}
        </Button>
        <Button
          variant="primary"
          control={api.getNextTriggerProps()}
          style={api.hasNextStep ? undefined : styles.spent}
        >
          {nextLabel}
        </Button>
      </div>
    </div>
  );
};
