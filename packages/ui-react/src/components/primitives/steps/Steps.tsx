import {
  cx,
  part,
  passthrough,
  reset,
  stepsStyles as styles,
} from '@linteljs/design';
import { mergeProps, normalizeProps } from '@zag-js/react';
import * as steps from '@zag-js/steps';
import { omit } from 'es-toolkit';
import { useId } from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { useMachine } from '@hooks/useMachine.ts';
import { Button } from '@primitives/button/Button.tsx';

import { Icon } from '@internal';

import type { PassthroughProps } from '@linteljs/design';
import type { StepInvalidDetails } from '@zag-js/steps';
import type { FC, ReactNode } from 'react';

export interface Step {
  readonly title: string;
  readonly note?: string | undefined;
  readonly content?: ReactNode | undefined;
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

  return (
    <div
      {...passthrough(rest)}
      {...machinePart(api.getRootProps(), cx('ljd-steps', className), styles.root)}
    >
      <div
        {...machinePart(
          api.getListProps(),
          'ljd-steps__list',
          styles.list,
          vertical && styles.listVertical,
        )}
      >
        {items.map((item, index) => {
          const state = api.getItemState({ index });

          return (
            <div
              key={item.title}
              {...machinePart(
                // Zag 1.44 puts `aria-current` here, exposing a child of the tablist that is not a tab.
                omit(api.getItemProps({ index }), ['aria-current']),
                'ljd-steps__item',
                styles.item,
                vertical && styles.itemVertical,
                !vertical && !state.last && styles.itemStretched,
              )}
            >
              <button
                {...machinePart(
                  mergeProps(api.getTriggerProps({ index }), { 'aria-current': state.current ? 'step' : undefined }),
                  'ljd-steps__trigger',
                  reset.bareButton,
                  reset.focusRing,
                  styles.trigger,
                  linear && styles.triggerLinear,
                )}
              >
                <span
                  {...machinePart(
                    api.getIndicatorProps({ index }),
                    'ljd-steps__mark',
                    styles.mark,
                    state.current && styles.markCurrent,
                    state.completed && styles.markComplete,
                  )}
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
                  {...machinePart(
                    api.getSeparatorProps({ index }),
                    'ljd-steps__separator',
                    styles.separator,
                    vertical && styles.separatorVertical,
                    state.completed && styles.separatorComplete,
                  )}
                />
              )}
            </div>
          );
        })}
      </div>

      {items.map((item, index) => {
        return (
          <div
            key={item.title}
            {...machinePart(api.getContentProps({ index }), 'ljd-steps__panel', styles.panel)}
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
