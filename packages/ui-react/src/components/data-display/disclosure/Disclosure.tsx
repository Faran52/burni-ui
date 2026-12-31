import {
  collapsibleContent,
  cx,
  dataAttr,
  disclosureStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { Collapsible, Icon } from '@internal';
import { keptInLayout, machinePart } from '@utils/propsUtils.ts';

import type { FC, ReactNode } from 'react';

export type DisclosureSize = 'sm' | 'md';

export interface DisclosureProps extends PassthroughProps {
  // Has to be worth reading closed, because most of them never get opened.
  readonly summary: ReactNode;
  readonly children: ReactNode;
  readonly meta?: ReactNode;
  // `sm` is as wide as its summary, or the full width when it has a `meta` to put at the end.
  readonly size?: DisclosureSize | undefined;
  readonly mark?: ReactNode;
  // For a mark that means two things rather than one turned: a plus against a minus.
  readonly markStatic?: boolean | undefined;
  readonly open?: boolean | undefined;
  readonly onOpenChange?: ((open: boolean) => void)
    | undefined;
  readonly defaultOpen?: boolean | undefined;
  // Draws the children only while open or closing, so what they hold is lost once closed.
  readonly lazy?: boolean | undefined;
  readonly className?: string | undefined;
}

export const Disclosure: FC<DisclosureProps> = ({
  summary,
  children,
  meta,
  size = 'md',
  mark,
  markStatic = false,
  open,
  onOpenChange,
  defaultOpen = false,
  lazy = false,
  className,
  ...rest
}) => {
  const small = size === 'sm';

  return (
    <Collapsible
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(details) => {
        onOpenChange?.(details.open);
      }}
    >
      {(api) => {
        const rootProps = machinePart(api.getRootProps(), cx('burni-disclosure', className), styles.root);
        const triggerProps = machinePart(
          api.getTriggerProps(),
          'burni-disclosure__trigger',
          reset.bareButton,
          reset.focusRing,
          styles.trigger,
          small && styles.triggerSm,
          small && meta !== undefined && styles.triggerSmFill,
        );
        const indicatorProps = machinePart(
          api.getIndicatorProps(),
          'burni-disclosure__mark',
          styles.mark,
          meta === undefined && !small && styles.markPushed,
          api.open && styles.markOpen,
          markStatic && styles.markStaticOverride,
        );
        const content = api.getContentProps();
        const contentProps = machinePart(keptInLayout(content), 'burni-disclosure__panel', collapsibleContent.block);

        return (
          <div
            {...rootProps}
            data-open={dataAttr(api.open)}
            {...passthrough(rest)}
          >
            <button
              type="button"
              {...triggerProps}
            >
              {summary}
              {meta !== undefined && (
                <span {...part('burni-disclosure__meta', styles.meta)}>
                  {meta}
                </span>
              )}
              <span
                {...indicatorProps}
                data-static={dataAttr(markStatic)}
                aria-hidden="true"
              >
                {mark ?? <Icon name="chevronDown" size={12} />}
              </span>
            </button>
            <div
              {...contentProps}
            >
              <div {...part('burni-disclosure__fold', collapsibleContent.item)}>
                <div {...part('burni-disclosure__body', styles.body, small && styles.bodySm)}>
                  {(!lazy || api.visible) && children}
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </Collapsible>
  );
};
