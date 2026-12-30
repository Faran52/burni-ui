import {
  alertStyles as styles,
  cx,
  part,
  passthrough,
  type PassthroughProps,
  type StyleArg,
  type Tone,
} from '@burni-ui/design';
import { useFocusReturn } from '@hooks/useFocusReturn.ts';
import { useFoldAway } from '@hooks/useFoldAway.ts';
import { Icon } from '@internal';
import { compact } from 'es-toolkit';
import {
  type FC,
  type ReactNode,
  useCallback,
  useRef,
} from 'react';

import { IconButton } from '../../general/icon-button/IconButton.tsx';

export interface AlertProps extends PassthroughProps {
  readonly children: ReactNode;
  readonly title?: string | undefined;
  // Beside the message, and under it where there is no room.
  readonly action?: ReactNode;
  // Error is something that failed, warn is something to know before acting.
  readonly tone?: Tone | undefined;
  // Read out as it appears. One that is on the page from the start has nothing to interrupt.
  readonly live?: boolean | undefined;
  // Draws the close button. Called once the alert has folded up, for the caller to take it away.
  readonly onDismiss?: (() => void)
    | undefined;
  readonly closeLabel?: string | undefined;
  readonly className?: string | undefined;
}

const TONE: Readonly<Record<Tone, StyleArg>> = {
  neutral: undefined,
  info: styles.info,
  success: styles.success,
  warn: styles.warn,
  error: styles.error,
};

export const Alert: FC<AlertProps> = ({
  children,
  title,
  action,
  tone = 'error',
  live = false,
  onDismiss,
  closeLabel = 'Close',
  className,
  ...rest
}) => {
  const foldAway = useFoldAway();
  const rootRef = useRef<HTMLDivElement>(null);
  const { ref: returnFocus, onFocus } = useFocusReturn();
  const ref = useCallback((root: HTMLDivElement) => {
    rootRef.current = root;

    return returnFocus(root);
  }, [returnFocus]);
  const liveRole = tone === 'error' ? 'alert' : 'status';
  const rootProps = part(cx('burni-alert', className), styles.root, TONE[tone]);

  return (
    <div
      role={live ? liveRole : undefined}
      data-tone={tone === 'neutral' ? undefined : tone}
      {...passthrough(rest)}
      {...rootProps}
      ref={ref}
      onFocus={onFocus}
    >
      {tone !== 'neutral' && (
        <span {...part('burni-alert__mark', styles.mark)}>
          <Icon name={tone} size={14} />
        </span>
      )}
      <div {...part('burni-alert__content', styles.content)}>
        <div {...part('burni-alert__body', styles.body)}>
          {title !== undefined && <p {...part('burni-alert__title', styles.title)}>{title}</p>}
          <div {...part('burni-alert__text', styles.text)}>{children}</div>
        </div>
        {action !== undefined && <div {...part('burni-alert__action', styles.action)}>{action}</div>}
      </div>
      {onDismiss !== undefined && (
        <span {...part('burni-alert__close', styles.mark, styles.close)}>
          <IconButton
            label={closeLabel}
            size="sm"
            hideTooltip
            onClick={() => {
              compact([rootRef.current])
                .forEach((root) => {
                  foldAway(root, onDismiss);
                });
            }}
          >
            <Icon name="close" size={13} />
          </IconButton>
        </span>
      )}
    </div>
  );
};
