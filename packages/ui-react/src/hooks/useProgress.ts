import * as progress from '@zag-js/progress';
import { normalizeProps, type PropTypes } from '@zag-js/react';
import { useId } from 'react';

import { useMachine } from './useMachine.ts';

import type { PassthroughProps } from '@burni-ui/design';

export interface ProgressOptions extends PassthroughProps {
  // null is indeterminate: a bar that says it is working without saying how far.
  readonly value: number | null;
  readonly min?: number | undefined;
  readonly max?: number | undefined;
  // Names the readout. Hidden, it stays the accessible name.
  readonly label?: string | undefined;
  readonly hideLabel?: boolean | undefined;
  readonly showValue?: boolean | undefined;
  readonly orientation?: 'horizontal' | 'vertical' | undefined;
  readonly formatOptions?: Intl.NumberFormatOptions | undefined;
  readonly locale?: string | undefined;
  // How the value is spoken, which is not always how it is printed.
  readonly translations?: progress.IntlTranslations | undefined;
  readonly className?: string | undefined;
}

export const useProgress = ({
  value,
  min = 0,
  max = 100,
  orientation = 'horizontal',
  formatOptions = {},
  locale,
  translations,
  id: elementId,
}: ProgressOptions): progress.Api<PropTypes> => {
  const id = useId();
  const service = useMachine(progress.machine, {
    id,
    ids: { root: elementId },
    value,
    min,
    // A share of nothing is no number, and Zag would print it as NaN%.
    max: max === min ? min + 1 : max,
    orientation,
    formatOptions,
    locale,
    translations,
  });

  return progress.connect(service, normalizeProps);
};
