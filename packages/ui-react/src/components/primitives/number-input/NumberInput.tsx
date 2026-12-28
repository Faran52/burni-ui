import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { Icon } from '@internal';
import {
  cx,
  field,
  numberInputStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
} from '@linteljs/design';
import { machinePart } from '@utils/propsUtils.ts';
import * as numberInput from '@zag-js/number-input';
import { mergeProps, normalizeProps } from '@zag-js/react';
import { type FC, useId } from 'react';

export interface NumberValue {
  // What the input holds, which is a partial number while it is being typed.
  readonly value: string;
  readonly valueAsNumber: number;
}

export interface NumberInputProps extends PassthroughProps {
  // Controlled, and a string: `1.` is a thing a caller can be holding and a number cannot.
  readonly value: string;
  readonly onValueChange: (value: NumberValue) => void;
  // Fires once the input is blurred or Enter is pressed, for anything expensive.
  readonly onValueCommit?: ((value: NumberValue) => void)
    | undefined;
  readonly onValueInvalid?: ((value: NumberValue) => void)
    | undefined;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly placeholder?: string | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  readonly min?: number | undefined;
  readonly max?: number | undefined;
  readonly step?: number | undefined;
  // Shift and Alt respectively, which the machine reads off the event.
  readonly largeStep?: number | undefined;
  readonly smallStep?: number | undefined;
  readonly allowMouseWheel?: boolean | undefined;
  readonly allowOverflow?: boolean | undefined;
  readonly clampValueOnBlur?: boolean | undefined;
  readonly focusInputOnChange?: boolean | undefined;
  readonly spinOnPress?: boolean | undefined;
  readonly formatOptions?: Intl.NumberFormatOptions | undefined;
  readonly inputMode?: numberInput.InputMode | undefined;
  readonly pattern?: string | undefined;
  // A control with no name posts nothing, which is why these are not optional extras.
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly required?: boolean | undefined;
  readonly readOnly?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly incrementLabel?: string | undefined;
  readonly decrementLabel?: string | undefined;
  readonly className?: string | undefined;
}

export const NumberInput: FC<NumberInputProps> = ({
  value,
  onValueChange,
  onValueCommit,
  onValueInvalid,
  label,
  hideLabel = false,
  placeholder,
  size = 'md',
  min = Number.MIN_SAFE_INTEGER,
  max = Number.MAX_SAFE_INTEGER,
  step,
  largeStep,
  smallStep,
  allowMouseWheel,
  allowOverflow = false,
  clampValueOnBlur,
  focusInputOnChange = true,
  spinOnPress = true,
  formatOptions,
  inputMode = 'decimal',
  pattern = '-?[0-9]*(.[0-9]+)?',
  name,
  form,
  required,
  readOnly,
  invalid,
  disabled = false,
  hint,
  error,
  incrementLabel = 'Increase',
  decrementLabel = 'Decrease',
  className,
  ...rest
}) => {
  const id = useId();
  const described = useField({
    hideLabel,
    size,
    disabled,
    hint,
    error,
    invalid,
  });

  const service = useMachine(numberInput.machine, {
    id,
    value,
    allowMouseWheel,
    formatOptions,
    name,
    form,
    required,
    readOnly,
    disabled,
    invalid: described.invalid,
    translations: {
      incrementLabel,
      decrementLabel,
    },
    onValueChange,
    onValueCommit,
    onValueInvalid,
    min,
    max,
    allowOverflow,
    focusInputOnChange,
    spinOnPress,
    inputMode,
    pattern,
    /**
     * Omitted rather than defaulted: the machine derives these from step and allowOverflow, and
     * there is no way to restate a derivation. useMachine compacts undefined away, so this is a
     * type requirement of exactOptionalPropertyTypes rather than a runtime guard.
     */
    ...(step !== undefined && { step }),
    ...(largeStep !== undefined && { largeStep }),
    ...(smallStep !== undefined && { smallStep }),
    ...(clampValueOnBlur !== undefined && { clampValueOnBlur }),
  });
  const api = numberInput.connect(service, normalizeProps);

  const rootProps = machinePart(api.getRootProps(), cx('ljd-field', className), field.root);
  const labelProps = machinePart(
    api.getLabelProps(),
    'ljd-field__label',
    field.label,
    hideLabel && reset.srOnly,
  );
  const controlMergedProps = mergeProps(api.getControlProps(), described.getShellProps(styles.shell));
  const inputProps = machinePart(
    api.getInputProps(),
    'ljd-number-input__control',
    reset.bareInput,
    field.control,
    styles.control,
  );
  const incrementTriggerProps = machinePart(
    api.getIncrementTriggerProps(),
    'ljd-number-input__step',
    reset.bareButton,
    reset.focusRing,
    styles.step,
  );
  const decrementTriggerProps = machinePart(
    api.getDecrementTriggerProps(),
    'ljd-number-input__step',
    reset.bareButton,
    reset.focusRing,
    styles.step,
  );

  return (
    <div {...rootProps}>
      <label
        {...labelProps}
      >
        {label}
      </label>
      <div
        {...passthrough(rest)}
        {...controlMergedProps}
      >
        <input
          placeholder={placeholder}
          {...described.getDescribedProps()}
          {...inputProps}
        />
        <span {...part('ljd-number-input__steppers', styles.steppers)}>
          <button
            type="button"
            {...incrementTriggerProps}
          >
            <Icon name="plus" size={10} />
          </button>
          <button
            type="button"
            {...decrementTriggerProps}
          >
            <Icon name="minus" size={10} />
          </button>
        </span>
      </div>
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}
    </div>
  );
};
