import {
  ariaAttr,
  cx,
  field,
  passthrough,
  reset,
  tagsInputStyles as styles,
} from '@linteljs/design';
import { mergeProps, normalizeProps } from '@zag-js/react';
import * as tagsInput from '@zag-js/tags-input';
import { useId } from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';

import { Icon } from '@internal';

import type { PassthroughProps } from '@linteljs/design';
import type { FC } from 'react';

export interface TagsInputProps extends PassthroughProps {
  // Controlled. The tags are the caller's; what is half typed is the machine's.
  readonly value: readonly string[];
  readonly onValueChange: (value: string[]) => void;
  readonly onInputValueChange?: ((inputValue: string) => void)
    | undefined;
  // Fires when `validate` refuses a tag, or `allowOverflow` keeps one past `max`. At `max` alone, Zag refuses silently.
  readonly onValueInvalid?: (() => void)
    | undefined;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly placeholder?: string | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  readonly max?: number | undefined;
  // Keeps a tag past `max` and marks the field invalid, rather than refusing it.
  readonly allowOverflow?: boolean | undefined;
  readonly maxLength?: number | undefined;
  // Ends a tag, and splits a pasted string.
  readonly delimiter?: string | RegExp | undefined;
  readonly addOnPaste?: boolean | undefined;
  readonly allowDuplicates?: boolean | undefined;
  // Enter or a double click reopens a tag for editing.
  readonly editable?: boolean | undefined;
  readonly blurBehavior?: 'clear' | 'add' | undefined;
  readonly validate?: ((details: tagsInput.ValidateArgs) => boolean)
    | undefined;
  readonly sanitizeValue?: ((value: string) => string)
    | undefined;
  readonly autoFocus?: boolean | undefined;
  // A control with no name posts nothing, which is why these are not optional extras.
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly required?: boolean | undefined;
  readonly readOnly?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly clearLabel?: string | undefined;
  readonly removeLabel?: ((value: string) => string)
    | undefined;
  readonly className?: string | undefined;
}

export const TagsInput: FC<TagsInputProps> = ({
  value,
  onValueChange,
  onInputValueChange,
  onValueInvalid,
  label,
  hideLabel = false,
  placeholder,
  size = 'md',
  max = Infinity,
  allowOverflow,
  maxLength,
  delimiter = ',',
  addOnPaste = false,
  allowDuplicates = false,
  editable = true,
  blurBehavior,
  validate,
  sanitizeValue,
  autoFocus,
  name,
  form,
  required,
  readOnly,
  invalid,
  disabled = false,
  hint,
  error,
  clearLabel = 'Clear all',
  removeLabel,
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

  const service = useMachine(tagsInput.machine, {
    id,
    value: [...value],
    allowOverflow,
    maxLength,
    blurBehavior,
    autoFocus,
    placeholder,
    name,
    form,
    required,
    readOnly,
    disabled,
    invalid: described.invalid,
    translations: {
      clearTriggerLabel: clearLabel,
      deleteTagTriggerLabel: removeLabel,
    },
    onValueChange: (details) => {
      onValueChange(details.value);
    },
    onInputValueChange: (details) => {
      onInputValueChange?.(details.inputValue);
    },
    onValueInvalid: () => {
      onValueInvalid?.();
    },
    max,
    delimiter,
    addOnPaste,
    allowDuplicates,
    editable,
    // Behaviour rather than a constant, so the machine's own trim and validate stay its own.
    ...(validate !== undefined && { validate }),
    ...(sanitizeValue !== undefined && { sanitizeValue }),
  });
  const api = tagsInput.connect(service, normalizeProps);

  return (
    <div {...machinePart(api.getRootProps(), cx('ljd-field', className), field.root)}>
      <label
        {...machinePart(
          api.getLabelProps(),
          'ljd-field__label',
          field.label,
          hideLabel && reset.srOnly,
        )}
      >
        {label}
      </label>
      <div
        {...passthrough(rest)}
        {...mergeProps(
          api.getControlProps(),
          described.getShellProps(styles.shell, styles[size]),
        )}
      >
        {api.value.map((tag, index) => {
          const item = {
            index,
            value: tag,
          };

          return (
            <span
              key={`${tag}-${String(index)}`}
              {...machinePart(
                // Zag 1.44 says a tag is disabled with `data-disabled` only.
                mergeProps(api.getItemProps(item), { 'aria-disabled': ariaAttr(api.getItemState(item).disabled) }),
                'ljd-tags-input__tag',
                styles.tag,
              )}
            >
              <span
                {...machinePart(
                  api.getItemPreviewProps(item),
                  'ljd-tags-input__tag-body',
                  styles.tagBody,
                )}
              >
                <span
                  {...machinePart(
                    api.getItemTextProps(item),
                    'ljd-tags-input__tag-text',
                    styles.tagText,
                  )}
                >
                  {tag}
                </span>
                <button
                  {...machinePart(
                    api.getItemDeleteTriggerProps(item),
                    'ljd-tags-input__tag-remove',
                    reset.bareButton,
                    reset.focusRing,
                    styles.remove,
                  )}
                >
                  <Icon name="close" size={10} />
                </button>
              </span>
              <input
                {...machinePart(
                  api.getItemInputProps(item),
                  'ljd-tags-input__tag-control',
                  reset.bareInput,
                  styles.tagInput,
                )}
              />
            </span>
          );
        })}
        <input
          {...described.getDescribedProps()}
          {...machinePart(
            api.getInputProps(),
            'ljd-tags-input__control',
            reset.bareInput,
            field.control,
            styles.control,
          )}
        />
        <button
          {...machinePart(
            api.getClearTriggerProps(),
            'ljd-tags-input__clear',
            reset.bareButton,
            reset.focusRing,
            styles.clear,
          )}
        >
          <Icon name="close" size={12} />
        </button>
      </div>
      <input {...machinePart(api.getHiddenInputProps(), 'ljd-tags-input__input')} />
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}
    </div>
  );
};
