import {
  cx,
  part,
  passthrough,
  reset,
  toggleStyles as styles,
} from '@linteljs/design';
import { normalizeProps } from '@zag-js/react';
import * as toggle from '@zag-js/toggle';

import { machinePart } from '@utils/propsUtils.ts';

import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { useMaterialTier } from '@primitives/material/Material.tsx';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export interface ToggleProps extends PassthroughProps {
  // Controlled. The component holds no state of its own.
  readonly pressed: boolean;
  readonly onPressedChange: (pressed: boolean) => void;
  // The accessible name, and the text, unless `children` draws something else.
  readonly label: string;
  readonly children?: ReactNode | undefined;
  readonly disabled?: boolean | undefined;
  // The machine has no form surface at all, so the kit posts this itself.
  readonly name?: string | undefined;
  readonly value?: string | undefined;
  readonly form?: string | undefined;
  readonly invalid?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly className?: string | undefined;
}

export const Toggle: FC<ToggleProps> = ({
  pressed,
  onPressedChange,
  label,
  children,
  disabled = false,
  name,
  value = 'on',
  form,
  invalid,
  hint,
  error,
  className,
  ...rest
}) => {
  const flat = useMaterialTier() === 'flat';
  const described = useField({
    disabled,
    hint,
    error,
    invalid,
  });

  const service = useMachine(toggle.machine, {
    pressed,
    disabled,
    onPressedChange,
  });
  const api = toggle.connect(service, normalizeProps);

  return (
    <span {...part('ljd-toggle-field', styles.field)}>
      <button
        aria-label={label}
        {...described.getDescribedProps()}
        {...passthrough(rest)}
        {...machinePart(
          api.getRootProps(),
          cx('ljd-toggle', className),
          reset.bareButton,
          reset.focusRing,
          styles.root,
          flat && styles.flat,
          disabled && styles.disabled,
        )}
      >
        {children ?? label}
      </button>
      {name !== undefined && (
        <input
          type="checkbox"
          hidden
          name={name}
          value={value}
          checked={pressed}
          form={form}
          readOnly
        />
      )}
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}
    </span>
  );
};
