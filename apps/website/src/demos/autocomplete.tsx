import { Autocomplete } from '@burni-ui/react';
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

// Type a few letters, then choose from what is left.
export const Basic = () => {
  const [value, setValue] = useState<string | null>(null);

  return (
    <Autocomplete
      label="Fruit"
      placeholder="Type a fruit"
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};

// Lets the reader keep what they typed when nothing matches.
export const AllowCustom = () => {
  const [value, setValue] = useState<string | null>(null);

  return (
    <Autocomplete
      label="Any fruit"
      allowCustom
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
    detail: 'Invited yesterday',
    group: 'Invited',
  },
];

// Groups and a second line, as in Select.
export const Grouped = () => {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Autocomplete
      label="Reviewer"
      placeholder="Type a name"
      options={PEOPLE}
      value={value}
      onValueChange={setValue}
    />
  );
};

// Pass onInputChange and the filtering is yours, so the list can come from a server.
export const Remote = () => {
  const [value, setValue] = useState<string | null>(null);
  const [found, setFound] = useState(PEOPLE);
  const [loading, setLoading] = useState(false);

  const search = (text: string) => {
    const wanted = text.toLowerCase();

    setLoading(true);

    setTimeout(() => {
      const matches = PEOPLE
        .filter((person) => {
          const name = person.label.toLowerCase();

          return name.includes(wanted);
        });

      setFound(matches);
      setLoading(false);
    }, ANSWER_MS);
  };

  return (
    <Autocomplete
      label="Search people"
      options={found}
      loading={loading}
      onInputChange={search}
      value={value}
      onValueChange={setValue}
    />
  );
};

const ANSWER_MS = 600;

// The hint explains. An error says what to do, and marks the field invalid.
export const HintAndError = () => {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Autocomplete
      label="Favourite fruit"
      options={FRUIT}
      value={value}
      onValueChange={setValue}
      hint="We bring it on Fridays."
      error={value === null ? 'Choose one to go on.' : undefined}
    />
  );
};

// It shows its value and cannot be changed.
export const Disabled = () => {
  const [value, setValue] = useState<string | null>('pear');
  return (
    <Autocomplete
      label="Fruit"
      disabled
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};
