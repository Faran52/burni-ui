import { useTooltip } from '@hooks/useTooltip.tsx';
import { Button } from '@primitives/button/Button.tsx';

import type { TooltipOptions } from '@hooks/useTooltip.tsx';
import type { ButtonSize, ButtonVariant } from '@primitives/button/Button.tsx';
import type { FC, ReactNode } from 'react';

export interface TooltipProps extends TooltipOptions {
  // Content, not the button: the machine props have to land on the control.
  readonly trigger: ReactNode;
  readonly size?: ButtonSize | undefined;
  readonly variant?: ButtonVariant | undefined;
  // Required when the trigger has no text of its own.
  readonly label?: string | undefined;
}

export const Tooltip: FC<TooltipProps> = ({
  trigger,
  size = 'md',
  variant = 'ghost',
  label,
  ...options
}) => {
  const { control, surface } = useTooltip(options);

  return (
    <>
      <Button
        variant={variant}
        size={size}
        control={control}
        aria-label={label}
      >
        {trigger}
      </Button>
      {surface}
    </>
  );
};
