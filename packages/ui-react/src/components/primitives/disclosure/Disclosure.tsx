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
import * as collapsible from '@zag-js/collapsible';
import { normalizeProps, useMachine } from '@zag-js/react';
import {
  useEffect,
  useId,
  useRef,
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
  const id = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);

  const service = useMachine(collapsible.machine, {
    id,
    open,
    defaultOpen,
    onOpenChange: (details) => {
      onOpenChange?.(details.open);
    },
  });
  const api = collapsible.connect(service, normalizeProps);

  /*
   * The machine owns the state and the semantics; the spring is still ours. Its exit tracker asks
   * the content for an `animationName` and, finding none, ends the exit on the same frame, so
   * `visible` is never the thing to hang a JS collapse on. `api.open` is.
   */
  useEffect(() => {
    if (panelRef.current === null) {
      return;
    }

    // An animation on mount says something happened when nothing did.
    if (!mountedRef.current) {
      mountedRef.current = true;

      return;
    }

    collapse(panelRef.current, api.open);
  }, [api.open]);

  return (
    <div
      {...api.getRootProps()}
      data-open={dataAttr(api.open)}
      {...passthrough(rest)}
      {...part(cx('lnt-disclosure', className), styles.root, rootMarker)}
    >
      <button
        {...api.getTriggerProps()}
        {...part('lnt-disclosure__trigger', reset.bareButton, reset.focusRing, styles.trigger)}
      >
        {summary}
        {meta !== undefined && (
          <span {...part('lnt-disclosure__meta', styles.meta)}>
            {meta}
          </span>
        )}
        <span
          {...api.getIndicatorProps()}
          data-static={dataAttr(markStatic)}
          aria-hidden="true"
          {...part(
            'lnt-disclosure__mark',
            styles.mark,
            meta === undefined && styles.markPushed,
            api.open && styles.markOpen,
            markStatic && styles.markStaticOverride,
          )}
        >
          {mark ?? <Icon name="chevronDown" size={12} />}
        </span>
      </button>
      <div
        {...api.getContentProps()}
        ref={panelRef}
        /**
         * The resting state, in the markup rather than written by an effect: an open disclosure
         * used to render closed until something ran, which is wrong on a server and wrong on any
         * page that never mounted.
         */
        hidden={!api.open}
        {...part('lnt-disclosure__panel', styles.panel)}
      >
        <div {...part('lnt-disclosure__body', styles.body)}>
          {children}
        </div>
      </div>
    </div>
  );
};
