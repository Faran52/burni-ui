import {
  type FieldParts,
  fieldProps,
  type FieldState,
} from '@burni-ui/design';
import { type ReactNode, useId } from 'react';

export interface FieldOptions extends Omit<FieldState, 'hasHint' | 'hasError'> {
  // Says what is wrong. Its presence is what makes the field invalid.
  readonly error?: ReactNode;
  readonly hint?: ReactNode;
}

// React supplies the id; every rule about which aria relationship is which lives in the kit.
export const useField = ({
  error,
  hint,
  ...state
}: FieldOptions): FieldParts => {
  const id = useId();
  const field = fieldProps(id, {
    ...state,
    hasHint: hint !== undefined,
    hasError: error !== undefined,
  });

  return field;
};
