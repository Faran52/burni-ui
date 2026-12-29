import { DateField } from './partials/DateField.tsx';

import type { PassthroughProps } from '@burni-ui/design';
import type { DateValue } from '@internationalized/date';
import type { FC } from 'react';

export interface DateInputProps extends PassthroughProps {
  // Controlled. Null is no date, and what a date with an empty segment reports.
  readonly value: DateValue | null;
  readonly onValueChange: (value: DateValue | null) => void;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  // A date outside these is kept and drawn as wrong, never moved.
  readonly min?: DateValue | undefined;
  readonly max?: DateValue | undefined;
  // Orders and names the segments.
  readonly locale?: string | undefined;
  // A control with no name posts nothing, which is why these are not optional extras.
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly required?: boolean | undefined;
  readonly readOnly?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly className?: string | undefined;
}

export const DateInput: FC<DateInputProps> = (props) => {
  return <DateField {...props} />;
};
