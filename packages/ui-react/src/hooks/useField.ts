import {
  ariaAttr,
  dataAttr,
  field,
  part,
  reset,
} from '@linteljs/ui';
import { useId } from 'react';

import type { PartProps } from '@linteljs/ui';
import type { ReactNode } from 'react';

export interface FieldOptions {
  // The caller renders the text; this only decides whether it is seen.
  readonly hideLabel?: boolean | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  readonly disabled?: boolean | undefined;
  // Says what is wrong. Its presence is what makes the field invalid.
  readonly error?: ReactNode | undefined;
  // Says what to type. Not a place for an error, which a reader is told about differently.
  readonly hint?: ReactNode | undefined;
  readonly invalid?: boolean | undefined;
}

interface Described {
  readonly 'id': string;
  readonly 'aria-invalid': 'true' | undefined;
  readonly 'aria-describedby': string | undefined;
  readonly 'aria-errormessage': string | undefined;
}

export interface ShellProps extends PartProps {
  readonly 'data-size': string;
  readonly 'data-invalid': '' | undefined;
}

// The id is the point: it is what the control's aria points at.
export interface DescriptionProps extends PartProps {
  readonly id: string;
}

export interface FieldApi {
  readonly invalid: boolean;
  readonly showHint: boolean;
  readonly showError: boolean;
  // The aria alone, for a control whose id a machine already owns.
  readonly getDescribedProps: () => Omit<Described, 'id'>;
  readonly getLabelProps: () => PartProps;
  readonly getShellProps: () => ShellProps;
  readonly getControlProps: () => Described;
  readonly getHintProps: () => DescriptionProps;
  readonly getErrorProps: () => DescriptionProps;
}

/**
 * The label, the shell and the two kinds of text under a control.
 *
 * Shared because Input and Autocomplete were wiring it twice and had already drifted: the same
 * label style shipped as `lnt-field__label` in one and `lnt-input__label` in the other, so a
 * consumer rule for either missed the other.
 *
 * A hint and an error are not one slot. A hint is `aria-describedby`, read as guidance; an error
 * is `aria-errormessage`, which a screen reader announces as the thing that is wrong and which
 * ARIA only honours while `aria-invalid` is true.
 */
export const useField = ({
  hideLabel = false,
  size = 'md',
  disabled = false,
  error,
  hint,
  invalid,
}: FieldOptions): FieldApi => {
  const id = useId();
  const showError = error !== undefined;
  const showHint = hint !== undefined;
  const isInvalid = invalid ?? showError;
  const described = {
    'aria-invalid': ariaAttr(isInvalid),
    'aria-describedby': showHint ? `${id}-hint` : undefined,
    // Only while invalid: ARIA ignores it otherwise, and a stale pointer is worse than none.
    'aria-errormessage': showError && isInvalid ? `${id}-error` : undefined,
  };

  return {
    invalid: isInvalid,
    showHint,
    showError,
    getLabelProps: () => {
      return part('lnt-field__label', field.label, hideLabel && reset.srOnly);
    },
    getShellProps: () => {
      return {
        ...part(
          'lnt-field__shell',
          field.shell,
          field[size],
          isInvalid && field.invalid,
          disabled && field.disabled,
        ),
        'data-size': size,
        'data-invalid': dataAttr(isInvalid),
      };
    },
    getDescribedProps: () => {
      return described;
    },
    getControlProps: () => {
      return {
        id,
        ...described,
      };
    },
    getHintProps: () => {
      return {
        ...part('lnt-field__hint', field.hint),
        id: `${id}-hint`,
      };
    },
    getErrorProps: () => {
      return {
        ...part('lnt-field__error', field.hint, field.hintError),
        id: `${id}-error`,
        role: 'alert',
      };
    },
  };
};
