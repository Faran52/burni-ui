import {
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import { collapse } from '@utils/motionUtils.ts';
import { cx, passthrough } from '@utils/propsUtils.ts';

import { Icon } from '@internal/icons/Icon.tsx';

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
  const axis = orientation === 'horizontal' ? 'inline' : 'block';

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

  return (
    <div
      className={cx('lnt-dcard', className)}
      data-tone={tone === 'neutral' ? undefined : tone}
      data-orientation={orientation === 'horizontal' ? 'horizontal' : undefined}
      data-open={isOpen || undefined}
      {...passthrough(rest)}
    >
      <button
        type="button"
        className="lnt-dcard__trigger"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
      >
        {icon !== undefined && <span className="lnt-dcard__icon">{icon}</span>}
        <span className="lnt-dcard__summary">{summary}</span>
        {meta !== undefined && <span className="lnt-dcard__meta">{meta}</span>}
        <span className="lnt-dcard__mark" aria-hidden="true"><Icon name="chevronDown" /></span>
      </button>
      <div ref={panelRef} className="lnt-dcard__panel" id={panelId} hidden>
        <div className="lnt-dcard__body">{children}</div>
      </div>
    </div>
  );
};
