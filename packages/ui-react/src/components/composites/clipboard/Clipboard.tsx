import {
  ariaAttr,
  clipboardStyles as styles,
  cx,
  part,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { Icon } from '@internal';
import { IconButton } from '@primitives/icon-button/IconButton.tsx';
import { useOptionalToast } from '@primitives/toast/ToastProvider.tsx';
import { portal } from '@utils/portalUtils.tsx';
import * as clipboard from '@zag-js/clipboard';
import { normalizeProps } from '@zag-js/react';
import { omit } from 'es-toolkit';
import {
  type FC,
  useId,
  useState,
} from 'react';

import type { ButtonSize, ButtonVariant } from '@primitives/button/Button.tsx';

export interface ClipboardProps extends PassthroughProps {
  readonly value: string;
  readonly copyLabel?: string | undefined;
  readonly copiedLabel?: string | undefined;
  // How long the tick, the toast and the pause on the button all last.
  readonly timeout?: number | undefined;
  readonly onStatusChange?: ((copied: boolean) => void)
    | undefined;
  readonly variant?: ButtonVariant | undefined;
  readonly size?: ButtonSize | undefined;
  readonly className?: string | undefined;
}

export const Clipboard: FC<ClipboardProps> = ({
  value,
  copyLabel = 'Copy to clipboard',
  copiedLabel = 'Copied to clipboard',
  timeout = 3000,
  onStatusChange,
  variant = 'ghost',
  size = 'sm',
  className,
  ...rest
}) => {
  const id = useId();
  const toast = useOptionalToast();
  const [copiedValue, setCopiedValue] = useState<string>();
  const service = useMachine(clipboard.machine, {
    id,
    value,
    timeout,
    onStatusChange: (details) => {
      setCopiedValue(value);

      toast?.push({
        text: copiedLabel,
        tone: 'success',
        duration: timeout,
      });

      onStatusChange?.(details.copied);
    },
  });
  const api = clipboard.connect(service, normalizeProps);
  const trigger = api.getTriggerProps();
  // Zag 1.49 goes on saying copied when the value changes under it.
  const copied = api.copied && copiedValue === value;

  return (
    <>
      <IconButton
        label={copied ? copiedLabel : copyLabel}
        variant={variant}
        size={size}
        control={copied ? omit(trigger, ['onClick']) : trigger}
        aria-disabled={ariaAttr(copied)}
        className={cx('burni-clipboard', className)}
        {...rest}
      >
        <span {...part('burni-clipboard__marks', styles.marks)}>
          <span {...part('burni-clipboard__copy', styles.indicator, copied && styles.away)}>
            <Icon name="copy" />
          </span>
          <span {...part('burni-clipboard__copied', styles.indicator, !copied && styles.away)}>
            <Icon name="check" />
          </span>
        </span>
      </IconButton>
      {/* A toast says it already. */}
      {toast === null && portal(
        <span role="status" {...part('burni-clipboard__status', reset.srOnly)}>{copied && copiedLabel}</span>,
      )}
    </>
  );
};
