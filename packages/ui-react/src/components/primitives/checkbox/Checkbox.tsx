import {
  checkboxInputMarker as inputMarker,
  checkboxStyles as styles,
  cx,
  dataAttr,
  part,
  passthrough,
} from '@linteljs/design';
import * as checkbox from '@zag-js/checkbox';
import { normalizeProps } from '@zag-js/react';
import { useId } from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';

import { Icon } from '@internal';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export type CheckedState = checkbox.CheckedState;

export interface CheckboxProps extends PassthroughProps {
  readonly label: ReactNode;
  readonly checked: CheckedState;
  // Takes the whole state, so a caller can be handed back to indeterminate. A boolean here made
  // mixed a state the control could leave and never return to.
  readonly onCheckedChange: (checked: CheckedState) => void;
  readonly detail?: ReactNode | undefined;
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
  ...rest
}) => {
  const id = useId();
  // Carries the description id, so dropping it leaves the control pointing at nothing.
  const described = useField({
    hint: detail,
    error,
    invalid,
  });
  const service = useMachine(checkbox.machine, {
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

  return (
    <label
      {...machinePart(
        api.getRootProps(),
        cx('ljd-checkbox', className),
        styles.root,
        styles[size],
        disabled && styles.disabled,
      )}
      data-size={size}
      data-invalid={dataAttr(described.invalid)}
      {...passthrough(rest)}
    >
      <input
        {...described.getDescribedProps()}
        {...machinePart(
          api.getHiddenInputProps(),
          'ljd-checkbox__input',
          styles.input,
          inputMarker,
        )}
      />
      <span
        {...machinePart(
          api.getControlProps(),
          'ljd-checkbox__box',
          styles.box,
          api.checkedState !== false && styles.boxActive,
          api.checked && styles.boxCheckedMark,
          api.indeterminate && styles.boxIndeterminateMark,
          described.invalid && styles.boxInvalid,
        )}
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
        <span {...machinePart(api.getLabelProps(), 'ljd-checkbox__name')}>{label}</span>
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
