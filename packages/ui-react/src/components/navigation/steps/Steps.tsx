import {
  ariaAttr,
  cx,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  stepsStyles as styles,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { useTurn } from '@hooks/useTurn.ts';
import { Icon } from '@internal';
import { machinePart } from '@utils/propsUtils.ts';
import { normalizeProps } from '@zag-js/react';
import * as steps from '@zag-js/steps';
import {
  type FC,
  type ReactNode,
  useId,
} from 'react';

import { Button } from '../../general/button/Button.tsx';
import { useDirection } from '../../layout/material/Material.tsx';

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
  readonly previousLabel?: string | undefined;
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
  previousLabel = 'Back',
  nextLabel = 'Next',
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const vertical = orientation === 'vertical';

  const service = useMachine(steps.machine, {
    id,
    ids: { root: elementId },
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
  const rtl = useDirection() === 'rtl';
  const turned = useTurn(api.value);

  const rootProps = machinePart(api.getRootProps(), cx('burni-steps', className), styles.root);
  const listProps = machinePart(
    api.getListProps(),
    'burni-steps__list',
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
            const itemProps = api.getItemProps({ index });
            const triggerProps = api.getTriggerProps({ index });

            const tickStyle = [styles.tickLine, state.completed && styles.tickDrawn];
            const indicatorProps = machinePart(
              api.getIndicatorProps({ index }),
              'burni-steps__mark',
              styles.mark,
              state.current && styles.markCurrent,
              state.completed && styles.markComplete,
            );
            const separatorProps = machinePart(
              api.getSeparatorProps({ index }),
              'burni-steps__separator',
              styles.separator,
              rtl && styles.separatorRtl,
              vertical && styles.separatorVertical,
              state.completed && styles.separatorComplete,
            );

            return (
              <div
                key={item.title}
                {...machinePart(
                  itemProps,
                  'burni-steps__item',
                  styles.item,
                  vertical && styles.itemVertical,
                  !vertical && !state.last && styles.itemStretched,
                )}
              >
                <button
                  type="button"
                  {...machinePart(
                    triggerProps,
                    'burni-steps__trigger',
                    reset.bareButton,
                    reset.focusRing,
                    styles.trigger,
                    linear && styles.triggerLinear,
                  )}
                >
                  <span
                    {...indicatorProps}
                  >
                    <span
                      aria-hidden={ariaAttr(state.completed)}
                      {...part('burni-steps__number', styles.number, state.completed && styles.numberGone)}
                    >
                      {index + 1}
                    </span>
                    <Icon
                      name="checkboxMark"
                      size={18}
                      shapeStyle={() => {
                        return tickStyle;
                      }}
                      style={styles.tick}
                    />
                  </span>
                  <span {...part('burni-steps__text', styles.text)}>
                    <span {...part('burni-steps__title', styles.title, state.current && styles.titleCurrent)}>
                      {item.title}
                    </span>
                    {item.note !== undefined && (
                      <span {...part('burni-steps__note', styles.note)}>{item.note}</span>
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
          const contentProps = machinePart(api.getContentProps({ index }), 'burni-steps__panel', styles.panel, turned);

          return (
            <div
              key={item.title}
              {...contentProps}
            >
              {item.content}
            </div>
          );
        })}

      <div {...part('burni-steps__nav', styles.nav)}>
        <Button
          variant="ghost"
          control={api.getPrevTriggerProps()}
          style={api.hasPrevStep ? undefined : styles.spent}
        >
          {previousLabel}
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
