import { fieldProps } from '@linteljs/ui';
import { useId } from 'react';

import type { FieldParts, FieldState } from '@linteljs/ui';
import type { ReactNode } from 'react';

export interface FieldOptions extends Omit<FieldState, 'hasHint' | 'hasError'> {
  // Says what is wrong. Its presence is what makes the field invalid.
  readonly error?: ReactNode | undefined;
  readonly hint?: ReactNode | undefined;
}

// React supplies the id; every rule about which aria relationship is which lives in the kit.
export const useField = ({
  error,
  hint,
  ...state
}: FieldOptions): FieldParts => {
  return fieldProps(useId(), {
    ...state,
    hasHint: hint !== undefined,
    hasError: error !== undefined,
  });
};
