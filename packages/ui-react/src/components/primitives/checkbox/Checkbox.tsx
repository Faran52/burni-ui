import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { Icon } from '@internal';
import {
  checkboxInputMarker as inputMarker,
  checkboxStyles as styles,
  cx,
  dataAttr,
  part,
  passthrough,
  type PassthroughProps,
} from '@linteljs/design';
import { machinePart } from '@utils/propsUtils.ts';
import * as checkbox from '@zag-js/checkbox';
import { normalizeProps } from '@zag-js/react';
import {
  type FC,
  type ReactNode,
  useId,
} from 'react';

import type { Props as MachineProps } from '@zag-js/checkbox';

export type CheckedState = checkbox.CheckedState;

type Reshaped
  = | 'id'
    | 'dir'
    | 'ids'
    | 'defaultChecked'
    | 'onCheckedChange';

export interface CheckboxProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  readonly label: ReactNode;
  readonly checked: CheckedState;
  // Takes the whole state, so a caller can be handed back to indeterminate. A boolean here made
  // mixed a state the control could leave and never return to.
  readonly onCheckedChange: (checked: CheckedState) => void;
  readonly detail?: ReactNode;
  readonly size?: 'sm' | 'md' | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly error?: string | undefined;
  readonly name?: string | undefined;
  readonly value?: string | undefined;
  readonly form?: string | undefined;
  readonly className?: string | undefined;
}

export const Checkbox: FC<CheckboxProps> = ({
  label,
  checked,
  onCheckedChange,
  detail,
  size = 'md',
  disabled = false,
  invalid,
  error,
  name,
  value = 'on',
  form,
  className,
  // The element's id, which the machine would otherwise take for its own.
  id: elementId,
  ...rest
}) => {
  const id = useId();
  // Carries the description id, so dropping it leaves the control pointing at nothing.
  const described = useField({
    hint: detail,
    error,
    invalid,
  });
  const [machineProps, elementProps] = checkbox.splitProps(rest);

  const service = useMachine(checkbox.machine, {
    ...machineProps,
    id,
    checked,
    disabled,
    invalid: described.invalid,
    name,
    value,
    form,
    onCheckedChange: (details) => {
      onCheckedChange(details.checked);
    },
  });
  const api = checkbox.connect(service, normalizeProps);

  const rootProps = machinePart(
    api.getRootProps(),
    cx('ljd-checkbox', className),
    styles.root,
    styles[size],
    disabled && styles.disabled,
  );
  const hiddenInputProps = machinePart(
    api.getHiddenInputProps(),
    'ljd-checkbox__input',
    styles.input,
    inputMarker,
  );
  const controlProps = machinePart(
    api.getControlProps(),
    'ljd-checkbox__box',
    styles.box,
    api.checkedState !== false && styles.boxActive,
    api.checked && styles.boxCheckedMark,
    api.indeterminate && styles.boxIndeterminateMark,
    described.invalid && styles.boxInvalid,
  );
  const labelProps = machinePart(api.getLabelProps(), 'ljd-checkbox__name');

  return (
    <label
      {...rootProps}
      data-size={size}
      data-invalid={dataAttr(described.invalid)}
      {...passthrough({
        ...elementProps,
        id: elementId,
      })}
    >
      <input
        {...described.getDescribedProps()}
        {...hiddenInputProps}
      />
      <span
        {...controlProps}
      >
        <Icon
          name="checkboxMark"
          size={16}
          shapeStyle={(tag) => {
            return tag === 'rect' ? styles.markDash : styles.markTick;
          }}
          style={styles.mark}
          className="ljd-checkbox__mark"
        />
      </span>
      <span {...part('ljd-checkbox__label', styles.label)}>
        {/* The name alone: a description inside the `aria-labelledby` target is read twice. */}
        <span {...labelProps}>{label}</span>
        {described.showHint && (
          <span {...described.getHintProps(styles.detail)}>{detail}</span>
        )}
        {described.showError && (
          <span {...described.getErrorProps(styles.detail)}>{error}</span>
        )}
      </span>
    </label>
  );
};
