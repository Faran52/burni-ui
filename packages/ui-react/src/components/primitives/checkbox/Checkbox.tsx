import {
  checkboxInputMarker as inputMarker,
  checkboxStyles as styles,
  cx,
  part,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { Icon } from '@internal';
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
    ids: { root: elementId },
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
    cx('burni-checkbox', className),
    styles.root,
    styles[size],
    disabled && styles.disabled,
  );
  const hiddenInputProps = machinePart(
    api.getHiddenInputProps(),
    'burni-checkbox__input',
    styles.input,
    inputMarker,
  );
  const controlProps = machinePart(
    api.getControlProps(),
    'burni-checkbox__box',
    styles.box,
    api.checkedState !== false && styles.boxActive,
    described.invalid && styles.boxInvalid,
  );
  const labelProps = machinePart(api.getLabelProps(), 'burni-checkbox__name');
  const tick = [styles.markTick, api.checked && styles.markTickOn];
  const dash = [styles.markDash, api.indeterminate && styles.markDashOn];

  return (
    <label
      {...rootProps}
      data-size={size}
      {...passthrough(elementProps)}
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
            return tag === 'rect' ? dash : tick;
          }}
          style={styles.mark}
          className="burni-checkbox__mark"
        />
      </span>
      <span {...part('burni-checkbox__label', styles.label)}>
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
