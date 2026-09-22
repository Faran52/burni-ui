import {
  cx,
  field,
  passthrough,
  pinInputStyles as styles,
  reset,
} from '@linteljs/ui';
import * as pinInput from '@zag-js/pin-input';
import { normalizeProps, useMachine } from '@zag-js/react';
import { useId } from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { useField } from '@hooks/useField.ts';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC } from 'react';

export interface PinInputProps extends PassthroughProps {
  // Controlled, one string per cell. An empty string is a cell nobody has filled.
  readonly value: readonly string[];
  readonly onValueChange: (value: string[]) => void;
  // Fires once every cell is filled, which is the only moment worth acting on.
  readonly onValueComplete?: ((value: string[]) => void)
    | undefined;
  readonly onValueInvalid?: ((value: string) => void)
    | undefined;
  readonly count: number;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly type?: 'numeric' | 'alphanumeric' | 'alphabetic' | undefined;
  // Sets autocomplete="one-time-code", so a phone offers the code it just received.
  readonly otp?: boolean | undefined;
  readonly mask?: boolean | undefined;
  readonly placeholder?: string | undefined;
  readonly pattern?: string | undefined;
  // Strips the dashes and spaces a caller pastes, before the value is checked.
  readonly sanitizeValue?: ((value: string) => string)
    | undefined;
  readonly autoFocus?: boolean | undefined;
  readonly autoSubmit?: boolean | undefined;
  readonly blurOnComplete?: boolean | undefined;
  readonly selectOnFocus?: boolean | undefined;
  // A control with no name posts nothing, which is why these are not optional extras.
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly required?: boolean | undefined;
  readonly readOnly?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly cellLabel?: ((index: number, length: number) => string)
    | undefined;
  readonly className?: string | undefined;
}

export const PinInput: FC<PinInputProps> = ({
  value,
  onValueChange,
  onValueComplete,
  onValueInvalid,
  count,
  label,
  hideLabel = false,
  type,
  otp,
  mask,
  placeholder,
  pattern,
  sanitizeValue,
  autoFocus,
  autoSubmit,
  blurOnComplete,
  selectOnFocus,
  name,
  form,
  required,
  readOnly,
  invalid,
  disabled = false,
  hint,
  error,
  cellLabel,
  className,
  ...rest
}) => {
  const id = useId();
  const described = useField({
    hideLabel,
    disabled,
    hint,
    error,
    invalid,
  });

  const service = useMachine(pinInput.machine, {
    id,
    count,
    value: [...value],
    mask,
    pattern,
    sanitizeValue,
    autoFocus,
    autoSubmit,
    blurOnComplete,
    selectOnFocus,
    name,
    form,
    required,
    readOnly,
    disabled,
    invalid: described.invalid,
    translations: { inputLabel: cellLabel },
    onValueChange: (details) => {
      onValueChange(details.value);
    },
    onValueComplete: (details) => {
      onValueComplete?.(details.value);
    },
    onValueInvalid: (details) => {
      onValueInvalid?.(details.value);
    },
    // A machine default applies only while its key is absent, so these cannot be spelt undefined.
    ...(type !== undefined && { type }),
    ...(otp !== undefined && { otp }),
    ...(placeholder !== undefined && { placeholder }),
  });
  const api = pinInput.connect(service, normalizeProps);
  const labelProps = api.getLabelProps();

  return (
    <div
      role="group"
      aria-labelledby={labelProps.id}
      {...described.getDescribedProps()}
      {...passthrough(rest)}
      {...machinePart(api.getRootProps(), cx('lnt-field', className), field.root)}
    >
      <label
        {...machinePart(
          labelProps,
          'lnt-field__label',
          field.label,
          hideLabel && reset.srOnly,
        )}
      >
        {label}
      </label>
      <div {...machinePart(api.getControlProps(), 'lnt-pin-input', styles.cells)}>
        {api.items.map((index) => {
          return (
            <input
              key={index}
              {...machinePart(
                api.getInputProps({ index }),
                'lnt-pin-input__cell',
                reset.bareInput,
                styles.cell,
                described.invalid && styles.cellInvalid,
                disabled && styles.cellDisabled,
              )}
            />
          );
        })}
      </div>
      <input {...machinePart(api.getHiddenInputProps(), 'lnt-pin-input__input')} />
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}
    </div>
  );
};
