import {
  Card,
  SegmentedControl,
} from '@burni-ui/react';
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

// One of them is always chosen.
export const Basic = () => {
  const [value, setValue] = useState('apple');

  return (
    <SegmentedControl
      label="Fruit"
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};

// Fill takes the whole width, in equal parts.
export const Fill = () => {
  const [value, setValue] = useState('pear');

  return (
    <SegmentedControl
      label="Fruit, full width"
      fill
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};

// What is chosen can still be read.
export const Disabled = () => {
  const [value, setValue] = useState('plum');
  return (
    <SegmentedControl
      label="Fruit, disabled"
      disabled
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};

const VIEWS = [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }];
const TOTALS = new Map([['day', '18 runs today'], ['week', '128 runs this week']]);

// It changes what is under it at once.
export const SwitchView = () => {
  const [view, setView] = useState('week');
  return (
    <Card
      title="Runs"
      action={(
        <SegmentedControl
          label="Period"
          options={VIEWS}
          value={view}
          onValueChange={setView}
        />
      )}
    >
      {TOTALS.get(view)}
    </Card>
  );
};
