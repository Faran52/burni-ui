import { Listbox } from '@burni-ui/react';
import { useState } from 'react';

const FRUIT = [
  {
    value: 'apple',
    label: 'Apple',
  },
  {
    value: 'pear',
    label: 'Pear',
  },
  {
    value: 'plum',
    label: 'Plum',
  },
];

// One option, chosen with a press or the arrow keys.
export const Single = () => {
  const [value, setValue] = useState<readonly string[]>(['pear']);

  return (
    <Listbox
      label="Fruit"
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};

// Each press adds an option or takes it away.
export const Multiple = () => {
  const [value, setValue] = useState<readonly string[]>(['apple', 'plum']);

  return (
    <Listbox
      label="Fruits"
      selectionMode="multiple"
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};

const PEOPLE = [
  {
    value: 'ada',
    label: 'Ada Lovelace',
    detail: 'Owner',
    group: 'Members',
  },
  {
    value: 'alan',
    label: 'Alan Turing',
    detail: 'Editor',
    group: 'Members',
  },
  {
    value: 'grace',
    label: 'Grace Hopper',
    detail: 'Has not answered yet',
    group: 'Invited',
    disabled: true,
  },
];

// Groups, a second line, and an option that cannot be chosen.
export const Grouped = () => {
  const [value, setValue] = useState<readonly string[]>(['ada']);
  return (
    <Listbox
      label="Reviewer"
      options={PEOPLE}
      value={value}
      onValueChange={setValue}
    />
  );
};

// Extended works like a file list: Shift takes a run, and Command or Control adds one more.
export const Extended = () => {
  const [value, setValue] = useState<readonly string[]>(['apple']);
  return (
    <Listbox
      label="Fruit to pack"
      selectionMode="extended"
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};

// The choice can be read and not changed.
export const Disabled = () => {
  const [value, setValue] = useState<readonly string[]>(['pear']);
  return (
    <Listbox
      label="Fruit of the day"
      disabled
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};
