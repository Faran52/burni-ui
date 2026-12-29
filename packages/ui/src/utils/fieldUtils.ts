import { field, reset } from '../styles.ts';

import {
  ariaAttr,
  dataAttr,
  part,
  type PartProps,
} from './propsUtils.ts';

import type { StyleArg } from '@types';

export interface FieldState {
  readonly hideLabel?: boolean | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  readonly disabled?: boolean | undefined;
  // Presence, not the node: what a hint or an error says is the binding's business, whether there
  // is one is the contract's.
  readonly hasHint?: boolean | undefined;
  readonly hasError?: boolean | undefined;
  readonly invalid?: boolean | undefined;
}

export interface DescribedProps {
  readonly 'aria-invalid': 'true' | undefined;
  readonly 'aria-describedby': string | undefined;
  readonly 'aria-errormessage': string | undefined;
}

export interface ControlProps extends DescribedProps {
  readonly id: string;
}

export interface LabelProps extends PartProps {
  readonly htmlFor: string;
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

export interface FieldParts {
  readonly invalid: boolean;
  readonly showHint: boolean;
  readonly showError: boolean;
  // The aria alone, for a control whose id a machine already owns.
  readonly getDescribedProps: () => DescribedProps;
  readonly getLabelProps: () => LabelProps;
  // Extra styles, because a shell holding a textarea is not the one-line box the scale draws.
  readonly getShellProps: (...styles: readonly StyleArg[]) => ShellProps;
  readonly getControlProps: () => ControlProps;
  // Extra styles, because a description sits in whatever box its control draws for it.
  readonly getHintProps: (...styles: readonly StyleArg[]) => DescriptionProps;
  readonly getErrorProps: (...styles: readonly StyleArg[]) => ErrorProps;
}

/*
 * A hint is `aria-describedby`, read as guidance; an error is `aria-errormessage`, which ARIA only
 * honours while `aria-invalid` is true. They are two relationships, so they cannot share one slot.
 * A binding supplies the id and renders the elements; every rule about which is which is here.
 */
export const fieldProps = (id: string, {
  hideLabel = false,
  size = 'md',
  disabled = false,
  hasHint = false,
  hasError = false,
  invalid,
}: FieldState): FieldParts => {
  // Passing an error is what makes a field invalid. `false` is a caller's choice and `undefined`
  // is nobody passing one, so this cannot collapse to a boolean default.
  const isInvalid = invalid ?? hasError;
  const described: DescribedProps = {
    'aria-invalid': ariaAttr(isInvalid),
    'aria-describedby': hasHint ? `${id}-hint` : undefined,
    // Only while invalid: ARIA ignores it otherwise, and a stale pointer is worse than none.
    'aria-errormessage': hasError && isInvalid ? `${id}-error` : undefined,
  };

  const parts: FieldParts = {
    invalid: isInvalid,
    showHint: hasHint,
    showError: hasError,
    getLabelProps: () => {
      const labelProps: LabelProps = {
        ...part('burni-field__label', field.label, hideLabel && reset.srOnly),
        htmlFor: id,
      };

      return labelProps;
    },
    getShellProps: (...styles) => {
      const shellProps: ShellProps = {
        ...part(
          'burni-field__shell',
          field.shell,
          field[size],
          isInvalid && field.invalid,
          disabled && field.disabled,
          ...styles,
        ),
        'data-size': size,
        'data-invalid': dataAttr(isInvalid),
      };

      return shellProps;
    },
    getDescribedProps: () => {
      return described;
    },
    getControlProps: () => {
      const controlProps: ControlProps = {
        id,
        ...described,
      };

      return controlProps;
    },
    getHintProps: (...styles) => {
      const hintProps: DescriptionProps = {
        ...part('burni-field__hint', field.hint, ...styles),
        id: `${id}-hint`,
      };

      return hintProps;
    },
    getErrorProps: (...styles) => {
      const errorProps: ErrorProps = {
        ...part('burni-field__error', field.hint, ...styles, field.hintError),
        id: `${id}-error`,
        role: 'alert',
      };

      return errorProps;
    },
  };

  return parts;
};
