import * as stylex from '@stylexjs/stylex';
import {
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import { collapse } from '@utils/motionUtils.ts';
import { cx, passthrough } from '@utils/propsUtils.ts';

import { Icon } from '@internal/icons/Icon.tsx';
import { reset } from '@internal/reset/Reset.stylex.ts';

import { styles } from './DisclosureCard.stylex.ts';

import type { PassthroughProps } from '@types';
import type { FC, ReactNode } from 'react';

export type CardTone = 'neutral' | 'warn' | 'error';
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
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);
  const [selfOpen, setSelfOpen] = useState(defaultOpen);
  const controlled = open !== undefined;
  const isOpen = controlled ? open : selfOpen;
  const horizontal = orientation === 'horizontal';
  const axis = horizontal ? 'inline' : 'block';

  useEffect(() => {
    if (panelRef.current === null) {
      return;
    }

    if (!mountedRef.current) {
      mountedRef.current = true;
      panelRef.current.hidden = !isOpen;

      return;
    }

    collapse(panelRef.current, isOpen, axis);
  }, [axis, isOpen]);

  const toggle = (): void => {
    if (!controlled) {
      setSelfOpen(!isOpen);
    }

    onOpenChange?.(!isOpen);
  };

  const cardProps = stylex.props(styles.card, cardToneVariant(tone), horizontal && styles.cardHorizontal);
  const triggerProps = stylex.props(
    reset.bareButton,
    reset.focusRing,
    styles.trigger,
    horizontal && styles.triggerHorizontal,
  );
  const iconProps = stylex.props(styles.icon, iconToneVariant(tone));
  const summaryProps = stylex.props(styles.summary, horizontal && styles.summaryHorizontal);
  const metaProps = stylex.props(styles.meta, horizontal && styles.metaHorizontal);
  const markProps = stylex.props(styles.mark, markRotation(horizontal, isOpen));
  const markIconProps = stylex.props(styles.markIcon);
  const panelProps = stylex.props(styles.panel);
  const bodyProps = stylex.props(styles.body);

  return (
    <div
      {...cardProps}
      className={cx('lnt-dcard', cardProps.className, className)}
      data-tone={tone === 'neutral' ? undefined : tone}
      data-orientation={horizontal ? 'horizontal' : undefined}
      data-open={isOpen || undefined}
      {...passthrough(rest)}
    >
      <button
        type="button"
        {...triggerProps}
        className={cx('lnt-dcard__trigger', triggerProps.className)}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
      >
        {icon !== undefined && (
          <span {...iconProps} className={cx('lnt-dcard__icon', iconProps.className)}>
            {icon}
          </span>
        )}
        <span {...summaryProps} className={cx('lnt-dcard__summary', summaryProps.className)}>
          {summary}
        </span>
        {meta !== undefined && (
          <span {...metaProps} className={cx('lnt-dcard__meta', metaProps.className)}>{meta}</span>
        )}
        <span
          {...markProps}
          className={cx('lnt-dcard__mark', markProps.className)}
          aria-hidden="true"
        >
          <Icon name="chevronDown" className={markIconProps.className} />
        </span>
      </button>
      <div
        ref={panelRef}
        {...panelProps}
        className={cx('lnt-dcard__panel', panelProps.className)}
        id={panelId}
        hidden
      >
        <div {...bodyProps} className={cx('lnt-dcard__body', bodyProps.className)}>{children}</div>
      </div>
    </div>
  );
};
