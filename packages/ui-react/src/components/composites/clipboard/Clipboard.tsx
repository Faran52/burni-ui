import {
  ariaAttr,
  clipboardStyles as styles,
  cx,
} from '@linteljs/design';
import * as clipboard from '@zag-js/clipboard';
import { normalizeProps } from '@zag-js/react';
import { omit } from 'es-toolkit';
import { useId } from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { useMachine } from '@hooks/useMachine.ts';
import { IconButton } from '@primitives/icon-button/IconButton.tsx';
import { useOptionalToast } from '@primitives/toast/ToastProvider.tsx';

import { Icon } from '@internal';

import type { PassthroughProps } from '@linteljs/design';
import type { ButtonSize, ButtonVariant } from '@primitives/button/Button.tsx';
import type { FC } from 'react';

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
  const service = useMachine(clipboard.machine, {
    id,
    value,
    timeout,
    translations: {
      triggerLabel: (copied) => {
        return copied ? copiedLabel : copyLabel;
      },
    },
    onStatusChange: (details) => {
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

  return (
    <IconButton
      label={api.copied ? copiedLabel : copyLabel}
      variant={variant}
      size={size}
      control={api.copied ? omit(trigger, ['onClick']) : trigger}
      aria-disabled={ariaAttr(api.copied)}
      className={cx('ljd-clipboard', className)}
      {...rest}
    >
      <span {...machinePart(api.getIndicatorProps({ copied: false }), 'ljd-clipboard__copy', styles.indicator)}>
        <Icon name="copy" />
      </span>
      <span {...machinePart(api.getIndicatorProps({ copied: true }), 'ljd-clipboard__copied', styles.indicator)}>
        <Icon name="check" />
      </span>
    </IconButton>
  );
};
