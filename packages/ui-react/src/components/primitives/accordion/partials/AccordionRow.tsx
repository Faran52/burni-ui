import {
  accordionStyles as styles,
  collapse,
  part,
  reset,
} from '@linteljs/ui';
import { useLayoutEffect, useRef } from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { Icon } from '@internal';

import type { AccordionItem } from '@primitives/accordion/Accordion.tsx';
import type * as accordion from '@zag-js/accordion';
import type { PropTypes } from '@zag-js/react';
import type { FC, ReactNode } from 'react';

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
  const panelRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);
  const itemProps = {
    value: item.value,
    disabled: item.disabled,
  };
  const { expanded, disabled } = api.getItemState(itemProps);

  useLayoutEffect(() => {
    if (panelRef.current === null) {
      return;
    }

    // An animation on mount says something happened when nothing did.
    if (!mountedRef.current) {
      mountedRef.current = true;

      return;
    }

    collapse(panelRef.current, expanded);
  }, [expanded]);

  return (
    <div {...machinePart(api.getItemProps(itemProps), 'lnt-accordion__item', styles.item)}>
      <h3 {...part('lnt-accordion__heading', styles.heading)}>
        <button
          {...machinePart(
            api.getItemTriggerProps(itemProps),
            'lnt-accordion__trigger',
            reset.bareButton,
            reset.focusRing,
            styles.trigger,
            disabled && styles.triggerDisabled,
          )}
        >
          {item.summary}
          {item.meta !== undefined && (
            <span {...part('lnt-accordion__meta', styles.meta)}>{item.meta}</span>
          )}
          <span
            {...machinePart(
              api.getItemIndicatorProps(itemProps),
              'lnt-accordion__mark',
              styles.mark,
              item.meta === undefined && styles.markPushed,
              expanded && styles.markOpen,
            )}
          >
            {mark ?? <Icon name="chevronDown" size={12} />}
          </span>
        </button>
      </h3>
      <div
        {...machinePart(api.getItemContentProps(itemProps), 'lnt-accordion__panel', styles.panel)}
        ref={panelRef}
      >
        <div {...part('lnt-accordion__body', styles.body)}>{item.content}</div>
      </div>
    </div>
  );
};
