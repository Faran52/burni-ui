import {
  cx,
  field,
  numberInputStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useFigureTurn } from '@hooks/useFigureTurn.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { FieldNotes, Icon } from '@internal';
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
    // Omitted, not defaulted: the machine derives these from `step` and `allowOverflow`.
    ...(step !== undefined && { step }),
    ...(largeStep !== undefined && { largeStep }),
    ...(smallStep !== undefined && { smallStep }),
    ...(clampValueOnBlur !== undefined && { clampValueOnBlur }),
  });
  const api = numberInput.connect(service, normalizeProps);
  const { figureRef, handlers } = useFigureTurn({
    value: api.valueAsNumber,
    pressed: service.state.matches('before:spin'),
  });

  const rootProps = machinePart(api.getRootProps(), cx('burni-field', className), field.root, field.column);
  const labelProps = machinePart(
    api.getLabelProps(),
    'burni-field__label',
    field.label,
    hideLabel && reset.srOnly,
  );
  const controlMergedProps = mergeProps(api.getControlProps(), described.getShellProps(styles.shell));
  const inputMergedProps = mergeProps(api.getInputProps(), handlers);
  const inputProps = machinePart(
    inputMergedProps,
    'burni-number-input__control',
    reset.bareInput,
    field.control,
    styles.control,
  );
  const incrementTriggerProps = machinePart(
    api.getIncrementTriggerProps(),
    'burni-number-input__step',
    reset.bareButton,
    reset.focusRing,
    styles.step,
    styles.up,
  );
  const decrementTriggerProps = machinePart(
    api.getDecrementTriggerProps(),
    'burni-number-input__step',
    reset.bareButton,
    reset.focusRing,
    styles.step,
    styles.down,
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
          ref={figureRef}
          placeholder={placeholder}
          {...described.getDescribedProps()}
          {...inputProps}
        />
        <span {...part('burni-number-input__steppers', styles.steppers)}>
          <button
            type="button"
            {...incrementTriggerProps}
          >
            <span {...part('burni-number-input__chevron', styles.chevron, styles.chevronUp)}>
              <Icon name="chevronDown" size={12} />
            </span>
          </button>
          <button
            type="button"
            {...decrementTriggerProps}
          >
            <span {...part('burni-number-input__chevron', styles.chevron)}>
              <Icon name="chevronDown" size={12} />
            </span>
          </button>
        </span>
      </div>
      <FieldNotes
        api={described}
        hint={hint}
        error={error}
      />
    </div>
  );
};
