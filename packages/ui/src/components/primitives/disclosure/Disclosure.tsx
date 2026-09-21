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

  return (
    <div
      className={cx('lnt-disclosure', className)}
      data-open={isOpen || undefined}
      {...passthrough(rest)}
    >
      <button
        type="button"
        className="lnt-disclosure__trigger"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
      >
        {label}
        {meta !== undefined && <span className="lnt-disclosure__meta">{meta}</span>}
        <span
          className="lnt-disclosure__mark"
          data-static={markStatic || undefined}
          aria-hidden="true"
        >
          {mark ?? <Icon name="chevronDown" />}
        </span>
      </button>
      <div ref={panelRef} className="lnt-disclosure__panel" id={panelId} hidden>
        <div className="lnt-disclosure__body">{children}</div>
      </div>
    </div>
  );
};
