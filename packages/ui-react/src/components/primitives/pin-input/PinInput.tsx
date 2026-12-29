import {
  cx,
  field,
  passthrough,
  type PassthroughProps,
  pinInputStyles as styles,
  reset,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as pinInput from '@zag-js/pin-input';
import { mergeProps, normalizeProps } from '@zag-js/react';
import { type FC, useId } from 'react';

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

const Pin: FC<PinInputProps> = ({
  value,
  onValueChange,
  onValueComplete,
  onValueInvalid,
  count,
  label,
  hideLabel = false,
  type = 'numeric',
  otp = false,
  mask,
  placeholder = '○',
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

  const service = useMachine(pinInput.machine, {
    id,
    ids: { root: elementId },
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
    type,
    otp,
    placeholder,
  });
  const api = pinInput.connect(service, normalizeProps);

  const rootProps = machinePart(api.getRootProps(), cx('burni-field', className), field.root);
  const labelProps = machinePart(
    api.getLabelProps(),
    'burni-field__label',
    field.label,
    hideLabel && reset.srOnly,
  );
  const controlProps = machinePart(api.getControlProps(), 'burni-pin-input', styles.cells);
  const hiddenInputProps = machinePart(api.getHiddenInputProps(), 'burni-pin-input__input');

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      <label
        {...labelProps}
      >
        {label}
      </label>
      <div
        {...described.getDescribedProps()}
        {...controlProps}
      >
        {api.items
          .map((index) => {
            // Zag 1.49 offers digits alone for any one-time code, letters in it or not.
            const cellProps = mergeProps(api.getInputProps({ index }), {
              inputMode: type === 'numeric' ? 'numeric' : 'text',
            });
            const inputProps = machinePart(
              cellProps,
              'burni-pin-input__cell',
              reset.bareInput,
              styles.cell,
              described.invalid && styles.cellInvalid,
              disabled && styles.cellDisabled,
            );

            return (
              <input
                key={index}
                {...inputProps}
              />
            );
          })}
      </div>
      <input {...hiddenInputProps} />
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}
    </div>
  );
};

// Zag 1.49 reads the count once, so another count is another machine.
export const PinInput: FC<PinInputProps> = (props) => {
  return <Pin key={props.count} {...props} />;
};
