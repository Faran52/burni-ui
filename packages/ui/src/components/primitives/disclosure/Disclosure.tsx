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

import { rootMarker, styles } from './Disclosure.stylex.ts';

import type { PassthroughProps } from '@types';
import type { FC, ReactNode } from 'react';

export interface DisclosureProps extends PassthroughProps {
  readonly label: ReactNode;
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
  label,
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
        {label}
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
          {mark ?? <Icon name="chevronDown" />}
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
