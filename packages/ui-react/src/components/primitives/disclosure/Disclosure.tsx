import {
  collapse,
  cx,
  dataAttr,
  disclosureRootMarker as rootMarker,
  disclosureStyles as styles,
  part,
  passthrough,
  reset,
} from '@linteljs/ui';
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

  return (
    <div
      data-open={dataAttr(isOpen)}
      {...passthrough(rest)}
      {...part(cx('lnt-disclosure', className), styles.root, rootMarker)}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
        {...part('lnt-disclosure__trigger', reset.bareButton, reset.focusRing, styles.trigger)}
      >
        {summary}
        {meta !== undefined && (
          <span {...part('lnt-disclosure__meta', styles.meta)}>
            {meta}
          </span>
        )}
        <span
          data-static={dataAttr(markStatic)}
          aria-hidden="true"
          {...part(
            'lnt-disclosure__mark',
            styles.mark,
            meta === undefined && styles.markPushed,
            isOpen && styles.markOpen,
            markStatic && styles.markStaticOverride,
          )}
        >
          {mark ?? <Icon name="chevronDown" size={12} />}
        </span>
      </button>
      <div
        ref={panelRef}
        id={panelId}
        hidden
        {...part('lnt-disclosure__panel', styles.panel)}
      >
        <div {...part('lnt-disclosure__body', styles.body)}>
          {children}
        </div>
      </div>
    </div>
  );
};
