import {
  ariaAttr,
  dataAttr,
  field,
  part,
  reset,
} from '@linteljs/ui';
import { useId } from 'react';

import type { PartProps, StyleArg } from '@linteljs/ui';
import type { ReactNode } from 'react';

export interface FieldOptions {
  readonly hideLabel?: boolean | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  readonly disabled?: boolean | undefined;
  // Says what is wrong. Its presence is what makes the field invalid.
  readonly error?: ReactNode | undefined;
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

export interface DescriptionProps extends PartProps {
  readonly id: string;
}

export interface ErrorProps extends DescriptionProps {
  readonly role: 'alert';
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
  // Extra styles, because a description sits in whatever box its control draws for it.
  readonly getHintProps: (...styles: readonly StyleArg[]) => DescriptionProps;
  readonly getErrorProps: (...styles: readonly StyleArg[]) => ErrorProps;
}

/*
 * A hint is `aria-describedby`, read as guidance; an error is `aria-errormessage`, which ARIA only
 * honours while `aria-invalid` is true. They are two relationships, so they cannot share one slot.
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
    getHintProps: (...styles) => {
      return {
        ...part('lnt-field__hint', field.hint, ...styles),
        id: `${id}-hint`,
      };
    },
    getErrorProps: (...styles) => {
      return {
        ...part('lnt-field__error', field.hint, ...styles, field.hintError),
        id: `${id}-error`,
        role: 'alert',
      };
    },
  };
};
