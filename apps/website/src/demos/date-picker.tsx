import {
  DatePicker,
  type DateValue,
  parseDate,
  parseDateTime,
  Stack,
} from '@burni-ui/react';
import { useState } from 'react';

const VISIT = parseDate('2026-03-09');
const MEETING = parseDateTime('2026-03-09T09:30');
const OPENS = parseDate('2026-03-04');
const CLOSES = parseDate('2026-04-17');
const TAKEN = ['2026-03-12', '2026-03-13'];

// Type a date, or open the month and pick one. On a phone the month opens in the middle of the window.
export const Basic = () => {
  const [value, setValue] = useState<DateValue | null>(VISIT);

  return (
    <DatePicker
      label="Visit"
      value={value}
      onValueChange={setValue}
    />
  );
};

// With no date yet, it opens on the month you name, or on today's.
export const Empty = () => {
  const [value, setValue] = useState<DateValue | null>(null);

  return (
    <DatePicker
      label="Visit"
      defaultFocusedValue={VISIT}
      required
      hint="Type a date or pick one."
      value={value}
      onValueChange={setValue}
    />
  );
};

// In the middle of every window, for a date worth a second look. Nothing changes until Done.
export const Modal = () => {
  const [value, setValue] = useState<DateValue | null>(VISIT);

  return (
    <DatePicker
      label="Visit"
      modal
      value={value}
      onValueChange={setValue}
    />
  );
};

// Days outside the limits, and days that are taken, cannot be picked. One that is typed is kept, and drawn as wrong.
export const Limits = () => {
  const [value, setValue] = useState<DateValue | null>(VISIT);

  return (
    <DatePicker
      label="Visit"
      min={OPENS}
      max={CLOSES}
      isDateUnavailable={(date) => {
        const day = date.toString();

        return TAKEN.includes(day);
      }}
      value={value}
      onValueChange={setValue}
    />
  );
};

// A day and a time in one value, which is posted as 2026-03-09T09:30.
export const Time = () => {
  const [value, setValue] = useState<DateValue | null>(MEETING);

  return (
    <DatePicker
      label="Meeting"
      time
      value={value}
      onValueChange={setValue}
    />
  );
};

// Small, read only and disabled.
export const States = () => {
  const [value, setValue] = useState<DateValue | null>(VISIT);
  return (
    <Stack gap="md" align="stretch">
      <DatePicker
        label="Small"
        size="sm"
        value={value}
        onValueChange={setValue}
      />
      <DatePicker
        label="Read only"
        readOnly
        value={value}
        onValueChange={setValue}
      />
      <DatePicker
        label="Disabled"
        disabled
        value={value}
        onValueChange={setValue}
      />
    </Stack>
  );
};
