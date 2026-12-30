import {
  cx,
  field,
  part,
  passthrough,
  type PassthroughProps,
  passwordInputStyles as styles,
  reset,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { FieldNotes, Icon } from '@internal';
import { machinePart } from '@utils/propsUtils.ts';
import * as passwordInput from '@zag-js/password-input';
import { mergeProps, normalizeProps } from '@zag-js/react';
import { type FC, useId } from 'react';

export interface PasswordInputProps extends PassthroughProps {
  // Controlled. The machine owns whether the characters show, not what they are.
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly placeholder?: string | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  // Controlled reveal, for a form that wants one eye for several fields.
  readonly visible?: boolean | undefined;
  readonly defaultVisible?: boolean | undefined;
  readonly onVisibilityChange?: ((visible: boolean) => void)
    | undefined;
  // `new-password` on a sign-up, so a manager offers to generate rather than to fill.
  readonly autoComplete?: 'current-password' | 'new-password' | undefined;
  readonly ignorePasswordManagers?: boolean | undefined;
  // A control with no name posts nothing, which is why these are not optional extras.
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly required?: boolean | undefined;
  readonly readOnly?: boolean | undefined;
  readonly maxLength?: number | undefined;
  readonly invalid?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly revealLabel?: string | undefined;
  readonly concealLabel?: string | undefined;
  readonly className?: string | undefined;
}

export const PasswordInput: FC<PasswordInputProps> = ({
  value,
  onValueChange,
  label,
  hideLabel = false,
  placeholder,
  size = 'md',
  visible,
  defaultVisible,
  onVisibilityChange,
  autoComplete = 'current-password',
  ignorePasswordManagers = false,
  name,
  form,
  required,
  readOnly = false,
  maxLength,
  invalid,
  disabled = false,
  hint,
  error,
  revealLabel = 'Show password',
  concealLabel = 'Hide password',
  className,
  ...rest
}) => {
  const id = useId();
  const described = useField({
    size,
    disabled,
    hint,
    error,
    invalid,
  });

  const service = useMachine(passwordInput.machine, {
    id,
    visible,
    defaultVisible,
    autoComplete,
    ignorePasswordManagers,
    name,
    required,
    readOnly,
    disabled,
    invalid: described.invalid,
    translations: {
      visibilityTrigger: (shown) => {
        return shown ? concealLabel : revealLabel;
      },
    },
    onVisibilityChange: (details) => {
      onVisibilityChange?.(details.visible);
    },
  });
  const api = passwordInput.connect(service, normalizeProps);

  const rootProps = machinePart(api.getRootProps(), cx('burni-field', className), field.root, field.column);
  const labelProps = machinePart(
    api.getLabelProps(),
    'burni-field__label',
    field.label,
    hideLabel && reset.srOnly,
  );
  const controlMergedProps = mergeProps(api.getControlProps(), described.getShellProps());
  const inputProps = machinePart(
    api.getInputProps(),
    'burni-password-input__control',
    reset.bareInput,
    field.control,
    styles.control,
  );
  // Zag 1.49 ignores a press on a read-only field, and leaves the button looking ready for one.
  const revealProps = mergeProps(api.getVisibilityTriggerProps(), { disabled: disabled || readOnly });
  const visibilityTriggerProps = machinePart(
    revealProps,
    'burni-password-input__reveal',
    reset.bareButton,
    reset.focusRing,
    styles.reveal,
    readOnly && styles.revealReadOnly,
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
          {...described.getDescribedProps()}
          {...inputProps}
          value={value}
          placeholder={placeholder}
          form={form}
          maxLength={maxLength}
          onChange={(event) => {
            onValueChange(event.target.value);
          }}
        />
        <button
          type="button"
          {...visibilityTriggerProps}
        >
          <span {...part('burni-password-input__eye', styles.eye, api.visible && styles.eyeAway)}>
            <Icon name="eye" size={14} />
          </span>
          <span {...part('burni-password-input__eye', styles.eye, !api.visible && styles.eyeAway)}>
            <Icon name="eyeOff" size={14} />
          </span>
        </button>
      </div>
      <FieldNotes
        api={described}
        hint={hint}
        error={error}
      />
    </div>
  );
};
