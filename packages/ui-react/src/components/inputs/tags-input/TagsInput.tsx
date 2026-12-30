import {
  ariaAttr,
  cx,
  field,
  inputStyles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  tagsInputStyles as styles,
} from '@burni-ui/design';
import { useEasedHeight } from '@hooks/useEasedHeight.ts';
import { useField } from '@hooks/useField.ts';
import { useFlow } from '@hooks/useFlow.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { FieldNotes, Icon } from '@internal';
import { machinePart } from '@utils/propsUtils.ts';
import { mergeProps, normalizeProps } from '@zag-js/react';
import * as tagsInput from '@zag-js/tags-input';
import { omit } from 'es-toolkit';
import { type FC, useId } from 'react';

import type { Props as MachineProps } from '@zag-js/tags-input';

type Reshaped
  = | 'id'
    // Zag hands back a tag's DOM id here, which is nothing a caller can use.
    | 'onHighlightChange'
    | 'dir'
    | 'ids'
    | 'value'
    | 'defaultValue'
    | 'onValueChange'
    | 'onInputValueChange'
    | 'onValueInvalid'
    | 'translations';

export interface TagsInputProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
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
  size = 'md',
  max = Infinity,
  delimiter = ',',
  addOnPaste = false,
  allowDuplicates = false,
  editable = true,
  validate,
  sanitizeValue,
  required,
  readOnly = false,
  invalid,
  disabled = false,
  hint,
  error,
  clearLabel = 'Clear all',
  removeLabel,
  className,
  // The element's id, which the machine would otherwise take for its own.
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const wellRef = useFlow();
  const tagsRef = useEasedHeight();
  const described = useField({
    hideLabel,
    size,
    disabled,
    hint,
    error,
    invalid,
  });

  const [machineProps, elementProps] = tagsInput.splitProps(rest);

  const service = useMachine(tagsInput.machine, {
    ...omit(machineProps, [
      'dir',
      'defaultValue',
      'validate',
      'sanitizeValue',
    ]),
    id,
    ids: { control: elementId },
    value: [...value],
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
  const interactive = !disabled && !readOnly;

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-field', className),
    field.root,
    field.column,
    styles.root,
  );
  const labelProps = machinePart(
    api.getLabelProps(),
    'burni-field__label',
    field.label,
    hideLabel && reset.srOnly,
  );
  const { id: labelId } = api.getLabelProps();
  const readOnlyProps = {
    ...described.getDescribedProps(),
    'role': 'group',
    'aria-labelledby': labelId,
  };
  // Zag 1.49 gives a read-only field a tab stop, and no name to read there.
  const controlMergedProps = mergeProps(
    api.getControlProps(),
    readOnly ? readOnlyProps : {},
    described.getShellProps(styles.shell, styles[size]),
  );
  const inputProps = machinePart(
    api.getInputProps(),
    'burni-tags-input__control',
    reset.bareInput,
    field.control,
    styles.control,
  );
  const clearMachine = omit(api.getClearTriggerProps(), ['hidden']);
  const clearProps = mergeProps(clearMachine, { disabled: api.empty });
  const clearTriggerProps = machinePart(
    clearProps,
    'burni-tags-input__clear',
    reset.bareButton,
    reset.focusRing,
    inputStyles.clear,
    styles.clear,
  );
  // Zag 1.49 hides the posted input from the browser too, so an empty required one stops a form unsaid.
  const postedProps = omit(api.getHiddenInputProps(), ['hidden']);
  const reachableProps = mergeProps(postedProps, {
    'aria-hidden': true,
    'tabIndex': -1,
    'onFocus': api.focus,
  });
  const hiddenInputProps = machinePart(reachableProps, 'burni-tags-input__input', reset.srOnly);

  return (
    <div {...rootProps}>
      <label
        {...labelProps}
      >
        {label}
      </label>
      <div
        {...passthrough(elementProps)}
        {...controlMergedProps}
        ref={wellRef}
      >
        <div
          {...part('burni-tags-input__tags', styles.tags, interactive && styles.tagsClearable)}
          ref={tagsRef}
        >
          {api.value
            .map((tag, index) => {
              const nth = api.value
                .slice(0, index)
                .filter((earlier) => {
                  return earlier === tag;
                }).length;
              const item = {
                index,
                value: tag,
              };

              const itemMergedProps = mergeProps(
                api.getItemProps(item),
                { 'aria-disabled': ariaAttr(api.getItemState(item).disabled) },
              );
              const itemPreviewProps = machinePart(
                api.getItemPreviewProps(item),
                'burni-tags-input__tag-body',
                styles.tagBody,
                !interactive && styles.tagBodyPlain,
              );
              const itemTextProps = machinePart(
                api.getItemTextProps(item),
                'burni-tags-input__tag-text',
                styles.tagText,
              );
              const itemDeleteTriggerProps = machinePart(
                api.getItemDeleteTriggerProps(item),
                'burni-tags-input__tag-remove',
                reset.bareButton,
                styles.remove,
              );
              const itemInputProps = machinePart(
                api.getItemInputProps(item),
                'burni-tags-input__tag-control',
                reset.bareInput,
                styles.tagInput,
              );

              return (
                <span
                  key={`${tag}-${String(nth)}`}
                  {...machinePart(
                  // Zag 1.49 says a tag is disabled with `data-disabled` only.
                    itemMergedProps,
                    'burni-tags-input__tag',
                    styles.tag,
                  )}
                >
                  <span
                    {...itemPreviewProps}
                  >
                    <span
                      {...itemTextProps}
                    >
                      {tag}
                    </span>
                    {interactive && (
                      <button
                        type="button"
                        {...itemDeleteTriggerProps}
                      >
                        <Icon name="close" size={10} />
                      </button>
                    )}
                  </span>
                  <input
                    {...itemInputProps}
                  />
                </span>
              );
            })}
          <input
            {...described.getDescribedProps()}
            aria-required={ariaAttr(required)}
            {...inputProps}
          />
        </div>
        {interactive && (
          <button
            type="button"
            {...clearTriggerProps}
          >
            <span {...part('burni-tags-input__clear-disc', inputStyles.disc)}>
              <Icon
                name="close"
                size={10}
                style={inputStyles.cross}
              />
            </span>
          </button>
        )}
      </div>
      <input {...hiddenInputProps} />
      <FieldNotes
        api={described}
        hint={hint}
        error={error}
      />
    </div>
  );
};
