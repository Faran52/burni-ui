import {
  DateInput,
  type DateValue,
  parseDate,
} from '@burni-ui/react';
import { useState } from 'react';

const VISIT = parseDate('2026-03-09');
const OPENS = parseDate('2026-04-01');

export const Basic = () => {
  const [value, setValue] = useState<DateValue | null>(VISIT);

  return (
    <DateInput
      label="Visit"
      value={value}
      onValueChange={setValue}
    />
  );
};

// The locale orders the segments and names them.
export const Locale = () => {
  const [value, setValue] = useState<DateValue | null>(VISIT);

  return (
    <DateInput
      label="Visit"
      locale="en-GB"
      value={value}
      onValueChange={setValue}
    />
  );
};

// The value is null until every segment has one.
export const Empty = () => {
  const [value, setValue] = useState<DateValue | null>(null);

  return (
    <DateInput
      label="Visit"
      required
      hint="Weekdays only."
      value={value}
      onValueChange={setValue}
    />
  );
};

// A date outside the limits is kept, and drawn as wrong.
export const Limits = () => {
  const [value, setValue] = useState<DateValue | null>(VISIT);

  return (
    <DateInput
      label="Visit"
      min={OPENS}
      error={value !== null && value.compare(OPENS) < 0 ? 'Choose a day from April on.' : undefined}
      value={value}
      onValueChange={setValue}
    />
  );
};
