import {
  cx,
  field,
  part,
  passthrough,
  radioGroupStyles as styles,
  reset,
} from '@linteljs/design';
import * as radio from '@zag-js/radio-group';
import { normalizeProps } from '@zag-js/react';
import { useId } from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';

import type { PassthroughProps } from '@linteljs/design';
import type { FC } from 'react';

export interface RadioOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean | undefined;
}

export interface RadioGroupProps extends PassthroughProps {
  readonly options: readonly RadioOption[];
  // Controlled. `null` is nothing chosen yet, which a required group starts in.
  readonly value: string | null;
  readonly onValueChange: (value: string | null) => void;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly orientation?: 'horizontal' | 'vertical' | undefined;
  // A control with no name posts nothing, which is why these are not optional extras.
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly required?: boolean | undefined;
  readonly readOnly?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly className?: string | undefined;
}

export const RadioGroup: FC<RadioGroupProps> = ({
  options,
  value,
  onValueChange,
  label,
  hideLabel = false,
  orientation = 'vertical',
  name,
  form,
  required,
  readOnly,
  disabled = false,
  invalid,
  hint,
  error,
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

  const service = useMachine(radio.machine, {
    id,
    value,
    orientation,
    name,
    form,
    required,
    readOnly,
    disabled,
    invalid: described.invalid,
    onValueChange: (details) => {
      onValueChange(details.value);
    },
  });
  const api = radio.connect(service, normalizeProps);

  return (
    <span {...part('ljd-radio-group-field', styles.field)}>
      <div
        {...described.getDescribedProps()}
        {...passthrough(rest)}
        {...machinePart(
          api.getRootProps(),
          cx('ljd-radio-group', className),
          styles.root,
          orientation === 'horizontal' && styles.horizontal,
        )}
      >
        <span
          {...machinePart(
            api.getLabelProps(),
            'ljd-field__label',
            field.label,
            hideLabel && reset.srOnly,
          )}
        >
          {label}
        </span>
        {options.map((option) => {
          const state = api.getItemState(option);

          return (
            <label
              key={option.value}
              {...machinePart(
                api.getItemProps(option),
                'ljd-radio-group__option',
                styles.item,
                state.disabled && styles.itemDisabled,
              )}
            >
              <span
                {...machinePart(
                  api.getItemControlProps(option),
                  'ljd-radio-group__dot',
                  styles.dot,
                  state.invalid && styles.dotInvalid,
                )}
              />
              <span
                {...machinePart(api.getItemTextProps(option), 'ljd-radio-group__name', styles.name)}
              >
                {option.label}
              </span>
              <input {...api.getItemHiddenInputProps(option)} />
            </label>
          );
        })}
      </div>
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}
    </span>
  );
};
