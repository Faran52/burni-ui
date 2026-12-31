import {
  collapsibleContent,
  contentSurface,
  cx,
  dataAttr,
  disclosureCardStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  type StyleArg,
  type Tone,
} from '@burni-ui/design';
import { Collapsible, Icon } from '@internal';
import { keptInLayout, machinePart } from '@utils/propsUtils.ts';

import { useMaterialTier } from '../../layout/material/Material.tsx';

import type { FC, ReactNode } from 'react';

export type CardTone = Extract<Tone, 'neutral' | 'warn' | 'error'>;
export type CardOrientation = 'vertical' | 'horizontal';

export interface DisclosureCardProps extends PassthroughProps {
  // Has to be worth reading closed, because most of them never get opened.
  readonly summary: ReactNode;
  readonly children: ReactNode;
  // Neutral takes no colour. There is deliberately no success tone.
  readonly tone?: CardTone | undefined;
  // What kind of record this is, on the leading edge. Takes the tone colour.
  readonly icon?: ReactNode;
  // The one figure that decides whether to open it: a duration, a count, an error code.
  readonly meta?: ReactNode;
  // Decided by what it sits in, not by taste. See the note in disclosure-card.css.
  readonly orientation?: CardOrientation | undefined;
  readonly open?: boolean | undefined;
  readonly onOpenChange?: ((open: boolean) => void)
    | undefined;
  // How a failure opens itself. Does not animate on first paint.
  readonly defaultOpen?: boolean | undefined;
  readonly className?: string | undefined;
}

const CARD_TONE: Readonly<Record<CardTone, StyleArg>> = {
  neutral: undefined,
  warn: contentSurface.warn,
  error: contentSurface.error,
};

const ICON_TONE: Readonly<Record<CardTone, StyleArg>> = {
  neutral: undefined,
  warn: contentSurface.inkWarn,
  error: contentSurface.inkError,
};

// Rotation is 2x2 (orientation x open), not two independent toggles, so it resolves to one
// variant here rather than layering styles.markOpen and styles.markHorizontal in array order.
const markRotation = (horizontal: boolean, open: boolean): StyleArg => {
  if (horizontal && open) {
    return styles.markOpenHorizontal;
  }

  if (horizontal) {
    return styles.markHorizontal;
  }

  if (open) {
    return styles.markOpen;
  }

  return null;
};

export const DisclosureCard: FC<DisclosureCardProps> = ({
  summary,
  children,
  tone = 'neutral',
  icon,
  meta,
  orientation = 'vertical',
  open,
  onOpenChange,
  defaultOpen = false,
  className,
  ...rest
}) => {
  const flat = useMaterialTier() === 'flat';
  const horizontal = orientation === 'horizontal';

  return (
    <Collapsible
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(details) => {
        onOpenChange?.(details.open);
      }}
    >
      {(api) => {
        const rootProps = machinePart(
          api.getRootProps(),
          cx('burni-dcard', className),
          contentSurface.base,
          flat && contentSurface.flat,
          CARD_TONE[tone],
          styles.card,
          horizontal && styles.cardHorizontal,
        );
        const triggerProps = machinePart(
          api.getTriggerProps(),
          'burni-dcard__trigger',
          reset.bareButton,
          reset.focusRing,
          styles.trigger,
          horizontal && styles.triggerHorizontal,
        );
        const markProps = part('burni-dcard__mark', styles.mark, markRotation(horizontal, api.open));
        const content = api.getContentProps();
        const contentProps = machinePart(
          keptInLayout(content),
          'burni-dcard__panel',
          collapsibleContent.block,
          horizontal && collapsibleContent.inline,
        );

        return (
          <div
            {...rootProps}
            data-tone={tone === 'neutral' ? undefined : tone}
            data-orientation={horizontal ? 'horizontal' : undefined}
            data-open={dataAttr(api.open)}
            {...passthrough(rest)}
          >
            <button
              type="button"
              {...triggerProps}
            >
              {icon !== undefined && (
                <span {...part('burni-dcard__icon', styles.icon, ICON_TONE[tone])}>
                  {icon}
                </span>
              )}
              <span {...part('burni-dcard__summary', styles.summary, horizontal && styles.summaryHorizontal)}>
                {summary}
              </span>
              {meta !== undefined && (
                <span
                  {...part(
                    'burni-dcard__meta',
                    styles.meta,
                    tone !== 'neutral' && styles.metaToned,
                    horizontal && styles.metaHorizontal,
                  )}
                >
                  {meta}
                </span>
              )}
              <span
                {...markProps}
                aria-hidden="true"
              >
                <Icon name="chevronDown" size={11} />
              </span>
            </button>
            <div
              {...contentProps}
            >
              <div {...part('burni-dcard__fold', collapsibleContent.item)}>
                <div {...part('burni-dcard__body', styles.body, horizontal && styles.bodyHorizontal)}>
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
