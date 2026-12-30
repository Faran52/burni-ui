import {
  Calendar,
  type DateValue,
  parseDate,
} from '@burni-ui/react';
import { useState } from 'react';

const FIRST = parseDate('2026-03-09');
const LAST = parseDate('2026-03-13');
const OPENS = parseDate('2026-03-04');
const CLOSES = parseDate('2026-04-17');

// Pick one day. The arrow keys move through the month.
export const Basic = () => {
  const [value, setValue] = useState<readonly DateValue[]>([FIRST]);

  return (
    <Calendar
      label="Visit"
      value={value}
      onValueChange={setValue}
    />
  );
};

// The first press starts the range and the second ends it, in either order.
export const Range = () => {
  const [value, setValue] = useState<readonly DateValue[]>([FIRST, LAST]);

  return (
    <Calendar
      label="Stay"
      selectionMode="range"
      value={value}
      onValueChange={setValue}
    />
  );
};

// Days outside the limits, and days that are taken, cannot be picked.
export const Limits = () => {
  const [value, setValue] = useState<readonly DateValue[]>([]);

  return (
    <Calendar
      label="Delivery"
      value={value}
      onValueChange={setValue}
      defaultFocusedValue={OPENS}
      min={OPENS}
      max={CLOSES}
      isDateUnavailable={(date) => {
        return date.compare(LAST) === 0;
      }}
    />
  );
};

// The locale names the months and decides which day a week starts on.
export const Locale = () => {
  const [value, setValue] = useState<readonly DateValue[]>([FIRST]);

  return (
    <Calendar
      label="Besuch"
      locale="de-DE"
      value={value}
      onValueChange={setValue}
    />
  );
};

// The month can be read, and no day can be picked.
export const Disabled = () => {
  const [value, setValue] = useState<readonly DateValue[]>([FIRST]);
  return (
    <Calendar
      label="Closed"
      disabled
      value={value}
      onValueChange={setValue}
    />
  );
};
