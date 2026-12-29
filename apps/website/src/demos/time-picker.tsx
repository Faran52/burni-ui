import { TimePicker } from '@burni-ui/react';
import { useState } from 'react';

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
