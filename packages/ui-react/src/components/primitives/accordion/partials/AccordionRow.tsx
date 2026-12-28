import {
  accordionStyles as styles,
  collapsibleContent,
  part,
  reset,
} from '@linteljs/design';
import { mergeProps } from '@zag-js/react';
import { omit } from 'es-toolkit';

import { machinePart } from '@utils/propsUtils.ts';

import { Collapsible, Icon } from '@internal';

import type { AccordionItem } from '@primitives/accordion/Accordion.tsx';
import type * as accordion from '@zag-js/accordion';
import type { PropTypes } from '@zag-js/react';
import type { FC, ReactNode } from 'react';

type MachineProps = NonNullable<Parameters<typeof mergeProps>[0]>;

export interface AccordionRowProps {
  readonly api: accordion.Api<PropTypes>;
  readonly item: AccordionItem;
  readonly mark?: ReactNode | undefined;
}

export const AccordionRow: FC<AccordionRowProps> = ({
  api,
  item,
  mark,
}) => {
  const itemProps = {
    value: item.value,
    disabled: item.disabled,
  };
  const { expanded, disabled } = api.getItemState(itemProps);

  // The collapsible owns visibility, as in Ark: the accordion's `hidden` has no closing state.
  const content = api.getItemContentProps(itemProps);
  const region: MachineProps = content;

  return (
    <div {...machinePart(api.getItemProps(itemProps), 'ljd-accordion__item', styles.item)}>
      <h3 {...part('ljd-accordion__heading', styles.heading)}>
        <button
          {...machinePart(
            api.getItemTriggerProps(itemProps),
            'ljd-accordion__trigger',
            reset.bareButton,
            reset.focusRing,
            styles.trigger,
            disabled && styles.triggerDisabled,
          )}
        >
          {item.summary}
          {item.meta !== undefined && (
            <span {...part('ljd-accordion__meta', styles.meta)}>{item.meta}</span>
          )}
          <span
            {...machinePart(
              api.getItemIndicatorProps(itemProps),
              'ljd-accordion__mark',
              styles.mark,
              item.meta === undefined && styles.markPushed,
              expanded && styles.markOpen,
            )}
          >
            {mark ?? <Icon name="chevronDown" size={12} />}
          </span>
        </button>
      </h3>
      <Collapsible
        open={expanded}
        ids={{ content: content.id }}
      >
        {(panel) => {
          return (
            <div
              {...machinePart(
                mergeProps(panel.getContentProps(), omit(region, ['hidden', 'data-state'])),
                'ljd-accordion__panel',
                collapsibleContent.block,
              )}
            >
              <div {...part('ljd-accordion__fold', collapsibleContent.item)}>
                <div {...part('ljd-accordion__body', styles.body)}>{item.content}</div>
              </div>
            </div>
          );
        }}
      </Collapsible>
    </div>
  );
};
