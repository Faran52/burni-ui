import { Stack, TimePicker } from '@burni-ui/react';
import { useState } from 'react';

// Type a time, or open the dial and pick one.
export const Basic = () => {
  const [value, setValue] = useState<string | null>('09:30');

  return (
    <TimePicker
      label="Start"
      value={value}
      onValueChange={setValue}
    />
  );
};

// The locale says whether the day has one half or two.
export const WholeDay = () => {
  const [value, setValue] = useState<string | null>('14:30');

  return (
    <TimePicker
      label="Beginn"
      locale="de-DE"
      triggerLabel="Uhrzeit auswählen"
      value={value}
      onValueChange={setValue}
    />
  );
};

// Hours outside the limits cannot be picked. A time that is typed is kept, and drawn as wrong.
export const Limits = () => {
  const [value, setValue] = useState<string | null>(null);

  return (
    <TimePicker
      label="Delivery"
      min="08:30"
      max="17:00"
      minuteStep={15}
      hint="Between 8:30 AM and 5 PM."
      value={value}
      onValueChange={setValue}
    />
  );
};

// In the middle of the window, where the choice counts on Done. A phone does this by itself.
export const Modal = () => {
  const [value, setValue] = useState<string | null>('09:30');

  return (
    <TimePicker
      label="Start"
      modal
      value={value}
      onValueChange={setValue}
    />
  );
};

// An error says what to do, and marks the field invalid.
export const HintAndError = () => {
  const [value, setValue] = useState<string | null>(null);
  return (
    <TimePicker
      label="Reminder"
      required
      hint="In your own time zone."
      error={value === null ? 'Choose a time to go on.' : undefined}
      value={value}
      onValueChange={setValue}
    />
  );
};

// Small, read only and disabled.
export const States = () => {
  const [value, setValue] = useState<string | null>('09:30');
  return (
    <Stack gap="md" align="stretch">
      <TimePicker
        label="Small"
        size="sm"
        value={value}
        onValueChange={setValue}
      />
      <TimePicker
        label="Read only"
        readOnly
        value={value}
        onValueChange={setValue}
      />
      <TimePicker
        label="Disabled"
        disabled
        value={value}
        onValueChange={setValue}
      />
    </Stack>
  );
};
