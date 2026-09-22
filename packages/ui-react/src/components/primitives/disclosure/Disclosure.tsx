import {
  collapse,
  cx,
  disclosureRootMarker as rootMarker,
  disclosureStyles as styles,
  passthrough,
  reset,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';
import {
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import { Icon } from '@internal';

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
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);
  const [selfOpen, setSelfOpen] = useState(defaultOpen);
  const controlled = open !== undefined;
  const isOpen = controlled ? open : selfOpen;

  useEffect(() => {
    if (panelRef.current === null) {
      return;
    }

    // An animation on mount says something happened when nothing did.
    if (!mountedRef.current) {
      mountedRef.current = true;
      panelRef.current.hidden = !isOpen;

      return;
    }

    collapse(panelRef.current, isOpen);
  }, [isOpen]);

  const toggle = (): void => {
    if (!controlled) {
      setSelfOpen(!isOpen);
    }

    onOpenChange?.(!isOpen);
  };

  const rootProps = stylex.props(styles.root, rootMarker);
  const triggerProps = stylex.props(reset.bareButton, reset.focusRing, styles.trigger);
  const metaProps = stylex.props(styles.meta);
  const markProps = stylex.props(
    styles.mark,
    meta === undefined && styles.markPushed,
    isOpen && styles.markOpen,
    markStatic && styles.markStaticOverride,
  );
  const panelProps = stylex.props(styles.panel);
  const bodyProps = stylex.props(styles.body);

  return (
    <div
      data-open={isOpen || undefined}
      {...passthrough(rest)}
      {...rootProps}
      className={cx('lnt-disclosure', rootProps.className, className)}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
        {...triggerProps}
        className={cx('lnt-disclosure__trigger', triggerProps.className)}
      >
        {summary}
        {meta !== undefined && (
          <span {...metaProps} className={cx('lnt-disclosure__meta', metaProps.className)}>
            {meta}
          </span>
        )}
        <span
          data-static={markStatic || undefined}
          aria-hidden="true"
          {...markProps}
          className={cx('lnt-disclosure__mark', markProps.className)}
        >
          {mark ?? <Icon name="chevronDown" size={12} />}
        </span>
      </button>
      <div
        ref={panelRef}
        id={panelId}
        hidden
        {...panelProps}
        className={cx('lnt-disclosure__panel', panelProps.className)}
      >
        <div {...bodyProps} className={cx('lnt-disclosure__body', bodyProps.className)}>
          {children}
        </div>
      </div>
    </div>
  );
};
