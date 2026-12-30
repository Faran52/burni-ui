import { Field } from '@burni-ui/react';

// Draw any control, and give it what you are handed.
export const Basic = () => {
  return (
    <Field label="Accent" hint="Buttons and links take this colour.">
      {(control) => {
        return (
          <input
            type="color"
            defaultValue="#3b82f6"
            {...control}
          />
        );
      }}
    </Field>
  );
};

// The label is marked, and the control is told that it is required.
export const Required = () => {
  return (
    <Field label="Starts on" required>
      {(control) => {
        return <input type="date" {...control} />;
      }}
    </Field>
  );
};

// An error is what makes the control invalid.
export const Invalid = () => {
  return (
    <Field label="Starts on" error="Pick a day after today.">
      {(control) => {
        return (
          <input
            type="date"
            defaultValue="2020-01-01"
            {...control}
          />
        );
      }}
    </Field>
  );
};
