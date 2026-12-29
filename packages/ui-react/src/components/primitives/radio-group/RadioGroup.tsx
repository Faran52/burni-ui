import {
  cx,
  field,
  part,
  passthrough,
  type PassthroughProps,
  radioGroupStyles as styles,
  reset,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as radio from '@zag-js/radio-group';
import { mergeProps, normalizeProps } from '@zag-js/react';
import { noop, omit } from 'es-toolkit';
import { type FC, useId } from 'react';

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
  readOnly = false,
  disabled = false,
  invalid,
  hint,
  error,
  className,
  id: elementId,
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
    ids: { root: elementId },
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

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-radio-group', className),
    styles.root,
    orientation === 'horizontal' && styles.horizontal,
  );
  const labelProps = machinePart(
    api.getLabelProps(),
    'burni-field__label',
    field.label,
    hideLabel && reset.srOnly,
  );

  return (
    <span {...part('burni-radio-group-field', styles.field)}>
      <div
        {...described.getDescribedProps()}
        {...passthrough(rest)}
        {...rootProps}
      >
        <span
          {...labelProps}
        >
          {label}
        </span>
        {options
          .map((option) => {
            const state = api.getItemState(option);

            const itemProps = machinePart(
              api.getItemProps(option),
              'burni-radio-group__option',
              styles.item,
              readOnly && styles.itemReadOnly,
              (disabled || option.disabled === true) && styles.itemDisabled,
            );
            const itemControlProps = machinePart(
              api.getItemControlProps(option),
              'burni-radio-group__dot',
              reset.focusRing,
              styles.dot,
              state.invalid && styles.dotInvalid,
            );
            const radioProps = omit(api.getItemHiddenInputProps(option), ['defaultChecked']);
            // Zag 1.49 has a read-only radio post nothing, and a press the caller refused post anyway.
            const itemInputProps = mergeProps(radioProps, {
              disabled: state.disabled,
              checked: state.checked,
              readOnly,
              onChange: noop,
            });
            const itemTextProps = machinePart(api.getItemTextProps(option), 'burni-radio-group__name', styles.name);

            return (
              <label
                key={option.value}
                {...itemProps}
              >
                <span
                  {...itemControlProps}
                />
                <span
                  {...itemTextProps}
                >
                  {option.label}
                </span>
                <input {...itemInputProps} />
              </label>
            );
          })}
      </div>
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}
    </span>
  );
};
