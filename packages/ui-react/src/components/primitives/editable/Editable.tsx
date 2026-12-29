import {
  cx,
  editableStyles as styles,
  field,
  part,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { Icon } from '@internal';
import { machinePart } from '@utils/propsUtils.ts';
import * as editable from '@zag-js/editable';
import { normalizeProps } from '@zag-js/react';
import { type FC, useId } from 'react';

import type { Props as MachineProps } from '@zag-js/editable';

export interface EditablePlaceholders {
  readonly edit: string;
  readonly preview: string;
}

type Reshaped
  = | 'id'
    | 'dir'
    | 'ids'
    | 'defaultValue'
    | 'onValueChange'
    | 'onValueCommit'
    | 'onValueRevert'
    | 'onEditChange'
    | 'translations';

export interface EditableProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  // Controlled. Fires through the typing, which is not the same as committing.
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  // Fires once, on Enter or on blur, depending on `submitMode`.
  readonly onValueCommit?: ((value: string) => void)
    | undefined;
  // Fires on Escape, carrying the value that was put back.
  readonly onValueRevert?: ((value: string) => void)
    | undefined;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly placeholder?: string | EditablePlaceholders | undefined;
  readonly activationMode?: editable.ActivationMode | undefined;
  readonly submitMode?: editable.SubmitMode | undefined;
  readonly selectOnFocus?: boolean | undefined;
  // Grows the box to the text, so the preview and the input occupy the same width.
  readonly autoResize?: boolean | undefined;
  readonly edit?: boolean | undefined;
  readonly defaultEdit?: boolean | undefined;
  readonly onEditChange?: ((edit: boolean) => void)
    | undefined;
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
  readonly editLabel?: string | undefined;
  readonly submitLabel?: string | undefined;
  readonly cancelLabel?: string | undefined;
  readonly className?: string | undefined;
}

export const Editable: FC<EditableProps> = ({
  value,
  onValueChange,
  onValueCommit,
  onValueRevert,
  label,
  hideLabel = false,
  placeholder,
  activationMode = 'focus',
  submitMode = 'both',
  selectOnFocus = true,
  autoResize = true,
  edit,
  defaultEdit,
  onEditChange,
  name,
  form,
  required,
  readOnly,
  maxLength,
  invalid,
  disabled = false,
  hint,
  error,
  editLabel = `Edit ${label}`,
  submitLabel = 'Save',
  cancelLabel = 'Cancel',
  className,
  // The element's id, which the machine would otherwise take for its own.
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

  const [machineProps, elementProps] = editable.splitProps(rest);

  const service = useMachine(editable.machine, {
    ...machineProps,
    id,
    value,
    placeholder,
    autoResize,
    edit,
    defaultEdit,
    name,
    form,
    required,
    readOnly,
    maxLength,
    disabled,
    invalid: described.invalid,
    // Unset, the machine labels the input "editable input", replacing the field name.
    translations: {
      input: label,
      edit: editLabel,
      submit: submitLabel,
      cancel: cancelLabel,
    },
    onValueChange: (details) => {
      onValueChange(details.value);
    },
    onValueCommit: (details) => {
      onValueCommit?.(details.value);
    },
    onValueRevert: (details) => {
      onValueRevert?.(details.value);
    },
    onEditChange: (details) => {
      onEditChange?.(details.edit);
    },
    activationMode,
    submitMode,
    selectOnFocus,
  });
  const api = editable.connect(service, normalizeProps);

  const rootProps = machinePart(api.getRootProps(), cx('burni-field', className), field.root);
  const labelProps = machinePart(
    api.getLabelProps(),
    'burni-field__label',
    field.label,
    hideLabel && reset.srOnly,
  );
  const areaProps = machinePart(api.getAreaProps(), 'burni-editable__area', styles.area);
  const inputProps = machinePart(
    api.getInputProps(),
    'burni-editable__control',
    reset.bareInput,
    styles.box,
    styles.control,
    described.invalid && styles.controlInvalid,
  );
  const previewProps = machinePart(
    api.getPreviewProps(),
    'burni-editable__preview',
    reset.focusRing,
    styles.box,
    styles.preview,
  );
  const controlProps = machinePart(api.getControlProps(), 'burni-editable__actions', styles.actions);
  const submitTriggerProps = machinePart(
    api.getSubmitTriggerProps(),
    'burni-editable__submit',
    reset.bareButton,
    reset.focusRing,
    styles.action,
  );
  const cancelTriggerProps = machinePart(
    api.getCancelTriggerProps(),
    'burni-editable__cancel',
    reset.bareButton,
    reset.focusRing,
    styles.action,
  );

  return (
    <div {...rootProps}>
      <label
        {...labelProps}
      >
        {label}
      </label>
      <div
        {...passthrough({
          ...elementProps,
          id: elementId,
        })}
        {...part('burni-editable', styles.row, disabled && styles.disabled)}
      >
        <div {...areaProps}>
          <input
            {...described.getDescribedProps()}
            {...inputProps}
          />
          <span
            {...previewProps}
          />
        </div>
        <div {...controlProps}>
          <button
            type="button"
            {...submitTriggerProps}
          >
            <Icon name="check" size={12} />
          </button>
          <button
            type="button"
            {...cancelTriggerProps}
          >
            <Icon name="close" size={12} />
          </button>
        </div>
      </div>
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}
    </div>
  );
};
