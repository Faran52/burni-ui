import {
  collapse,
  cx,
  dataAttr,
  disclosureCardStyles as styles,
  part,
  passthrough,
  reset,
} from '@linteljs/ui';
import * as collapsible from '@zag-js/collapsible';
import { normalizeProps, useMachine } from '@zag-js/react';
import {
  useId,
  useLayoutEffect,
  useRef,
} from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { Icon } from '@internal';

import type { PassthroughProps, Tone } from '@linteljs/ui';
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
  readonly icon?: ReactNode | undefined;
  // The one figure that decides whether to open it: a duration, a count, an error code.
  readonly meta?: ReactNode | undefined;
  // Decided by what it sits in, not by taste. See the note in disclosure-card.css.
  readonly orientation?: CardOrientation | undefined;
  readonly open?: boolean | undefined;
  readonly onOpenChange?: ((open: boolean) => void)
    | undefined;
  // How a failure opens itself. Does not animate on first paint.
  readonly defaultOpen?: boolean | undefined;
  readonly className?: string | undefined;
}

const cardToneVariant = (tone: CardTone): typeof styles.cardWarn | typeof styles.cardError | null => {
  if (tone === 'warn') {
    return styles.cardWarn;
  }

  if (tone === 'error') {
    return styles.cardError;
  }

  return null;
};

const iconToneVariant = (tone: CardTone): typeof styles.iconWarn | typeof styles.iconError | null => {
  if (tone === 'warn') {
    return styles.iconWarn;
  }

  if (tone === 'error') {
    return styles.iconError;
  }

  return null;
};

// Rotation is 2x2 (orientation x open), not two independent toggles, so it resolves to one
// variant here rather than layering styles.markOpen and styles.markHorizontal in array order.
const markRotation = (
  horizontal: boolean,
  open: boolean,
): typeof styles.markOpen | typeof styles.markHorizontal | typeof styles.markOpenHorizontal | null => {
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
  const id = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);
  const horizontal = orientation === 'horizontal';
  const axis = horizontal ? 'inline' : 'block';

  const service = useMachine(collapsible.machine, {
    id,
    open,
    defaultOpen,
    onOpenChange: (details) => {
      onOpenChange?.(details.open);
    },
  });
  const api = collapsible.connect(service, normalizeProps);

  // The spring stays ours: the machine's exit tracker ends on the frame it starts when the content
  // carries no CSS animation, so `api.open` is what a JS collapse follows.
  useLayoutEffect(() => {
    if (panelRef.current === null) {
      return;
    }

    if (!mountedRef.current) {
      mountedRef.current = true;

      return;
    }

    collapse(panelRef.current, api.open, axis);
  }, [axis, api.open]);

  return (
    <div
      {...machinePart(
        api.getRootProps(),
        cx('lnt-dcard', className),
        styles.card,
        cardToneVariant(tone),
        horizontal && styles.cardHorizontal,
      )}

      data-tone={tone === 'neutral' ? undefined : tone}
      data-orientation={horizontal ? 'horizontal' : undefined}
      data-open={dataAttr(api.open)}
      {...passthrough(rest)}
    >
      <button
        {...machinePart(
          api.getTriggerProps(),
          'lnt-dcard__trigger',
          reset.bareButton,
          reset.focusRing,
          styles.trigger,
          horizontal && styles.triggerHorizontal,
        )}
      >
        {icon !== undefined && (
          <span {...part('lnt-dcard__icon', styles.icon, iconToneVariant(tone))}>
            {icon}
          </span>
        )}
        <span {...part('lnt-dcard__summary', styles.summary, horizontal && styles.summaryHorizontal)}>
          {summary}
        </span>
        {meta !== undefined && (
          <span {...part('lnt-dcard__meta', styles.meta, horizontal && styles.metaHorizontal)}>{meta}</span>
        )}
        <span
          {...part('lnt-dcard__mark', styles.mark, markRotation(horizontal, api.open))}
          aria-hidden="true"
        >
          <Icon name="chevronDown" size={11} />
        </span>
      </button>
      <div
        {...machinePart(api.getContentProps(), 'lnt-dcard__panel', styles.panel)}
        ref={panelRef}
        // The resting state lives in the markup, not in an effect, so the card is correct with
        // nothing mounted.
        hidden={!api.open}
      >
        <div {...part('lnt-dcard__body', styles.body)}>{children}</div>
      </div>
    </div>
  );
};
