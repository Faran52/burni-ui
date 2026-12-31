import {
  accordionStyles as styles,
  collapsibleContent,
  part,
  reset,
} from '@burni-ui/design';
import { Collapsible, Icon } from '@internal';
import { keptInLayout, machinePart } from '@utils/propsUtils.ts';
import { mergeProps, type PropTypes } from '@zag-js/react';
import { omit } from 'es-toolkit';

import type * as accordion from '@zag-js/accordion';
import type { FC, ReactNode } from 'react';
import type { AccordionItem } from '../Accordion.tsx';

type MachineProps = NonNullable<Parameters<typeof mergeProps>[0]>;

export interface AccordionRowProps {
  readonly api: accordion.Api<PropTypes>;
  readonly item: AccordionItem;
  readonly mark?: ReactNode;
  readonly horizontal: boolean;
}

export const AccordionRow: FC<AccordionRowProps> = ({
  api,
  item,
  mark,
  horizontal,
}) => {
  const itemProps = {
    value: item.value,
    disabled: item.disabled,
  };
  const { expanded, disabled } = api.getItemState(itemProps);

  // The collapsible owns visibility, as in Ark: the accordion's `hidden` has no closing state.
  const content = api.getItemContentProps(itemProps);
  const region: MachineProps = content;

  const rowProps = machinePart(
    api.getItemProps(itemProps),
    'burni-accordion__item',
    styles.item,
    horizontal && styles.itemHorizontal,
  );
  const itemTriggerProps = machinePart(
    api.getItemTriggerProps(itemProps),
    'burni-accordion__trigger',
    reset.bareButton,
    reset.focusRing,
    styles.trigger,
    disabled && styles.triggerDisabled,
  );
  const itemIndicatorProps = machinePart(
    api.getItemIndicatorProps(itemProps),
    'burni-accordion__mark',
    styles.mark,
    item.meta === undefined && styles.markPushed,
    expanded && styles.markOpen,
  );
  const ids = { content: content.id };

  return (
    <div {...rowProps}>
      <h3 {...part('burni-accordion__heading', styles.heading)}>
        <button
          type="button"
          {...itemTriggerProps}
        >
          {item.summary}
          {item.meta !== undefined && (
            <span {...part('burni-accordion__meta', styles.meta)}>{item.meta}</span>
          )}
          <span
            {...itemIndicatorProps}
          >
            {mark ?? <Icon name="chevronDown" size={12} />}
          </span>
        </button>
      </h3>
      <Collapsible
        open={expanded}
        ids={ids}
      >
        {(panel) => {
          const panelContent = panel.getContentProps();
          const panelProps = keptInLayout(panelContent);
          const contentMergedProps = mergeProps(panelProps, omit(region, ['hidden', 'data-state']));

          return (
            <div
              {...machinePart(
                contentMergedProps,
                'burni-accordion__panel',
                collapsibleContent.block,
              )}
            >
              <div {...part('burni-accordion__fold', collapsibleContent.item)}>
                <div {...part('burni-accordion__body', styles.body)}>{item.content}</div>
              </div>
            </div>
          );
        }}
      </Collapsible>
    </div>
  );
};
