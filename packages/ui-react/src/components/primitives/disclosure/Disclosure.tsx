import {
  collapsibleContent,
  cx,
  dataAttr,
  disclosureStyles as styles,
  part,
  passthrough,
  reset,
} from '@linteljs/ui';

import { machinePart } from '@utils/propsUtils.ts';

import { Collapsible, Icon } from '@internal';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export interface DisclosureProps extends PassthroughProps {
  // Has to be worth reading closed, because most of them never get opened.
  readonly summary: ReactNode;
  readonly children: ReactNode;
  readonly meta?: ReactNode | undefined;
  readonly mark?: ReactNode | undefined;
  // For a mark that means two things rather than one turned: a plus against a minus.
  readonly markStatic?: boolean | undefined;
  readonly open?: boolean | undefined;
  readonly onOpenChange?: ((open: boolean) => void)
    | undefined;
  readonly defaultOpen?: boolean | undefined;
  readonly className?: string | undefined;
}

export const Disclosure: FC<DisclosureProps> = ({
  summary,
  children,
  meta,
  mark,
  markStatic = false,
  open,
  onOpenChange,
  defaultOpen = false,
  className,
  ...rest
}) => {
  return (
    <Collapsible
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(details) => {
        onOpenChange?.(details.open);
      }}
    >
      {(api) => {
        return (
          <div
            {...machinePart(api.getRootProps(), cx('lnt-disclosure', className), styles.root)}
            data-open={dataAttr(api.open)}
            {...passthrough(rest)}
          >
            <button
              {...machinePart(
                api.getTriggerProps(),
                'lnt-disclosure__trigger',
                reset.bareButton,
                reset.focusRing,
                styles.trigger,
              )}
            >
              {summary}
              {meta !== undefined && (
                <span {...part('lnt-disclosure__meta', styles.meta)}>
                  {meta}
                </span>
              )}
              <span
                {...machinePart(
                  api.getIndicatorProps(),
                  'lnt-disclosure__mark',
                  styles.mark,
                  meta === undefined && styles.markPushed,
                  api.open && styles.markOpen,
                  markStatic && styles.markStaticOverride,
                )}
                data-static={dataAttr(markStatic)}
                aria-hidden="true"
              >
                {mark ?? <Icon name="chevronDown" size={12} />}
              </span>
            </button>
            <div
              {...machinePart(api.getContentProps(), 'lnt-disclosure__panel', collapsibleContent.block)}
            >
              <div {...part('lnt-disclosure__fold', collapsibleContent.item)}>
                <div {...part('lnt-disclosure__body', styles.body)}>
                  {children}
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </Collapsible>
  );
};
