import { RatingGroup } from '@burni-ui/react';
import { useState } from 'react';

const GOOD = 3;
const BETTER = 3.5;
const AVERAGE = 4.5;

export const Basic = () => {
  const [value, setValue] = useState(GOOD);

  return (
    <RatingGroup
      label="Quality"
      value={value}
      onValueChange={setValue}
    />
  );
};

// The left half of a star is half a point.
export const Halves = () => {
  const [value, setValue] = useState(BETTER);

  return (
    <RatingGroup
      label="Quality"
      allowHalf
      value={value}
      onValueChange={setValue}
    />
  );
};

// 0 is no rating yet.
export const Invalid = () => {
  const [value, setValue] = useState(0);

  return (
    <RatingGroup
      label="Quality"
      required
      error={value === 0 ? 'Choose a rating.' : undefined}
      value={value}
      onValueChange={setValue}
    />
  );
};

export const ReadOnly = () => {
  const [value, setValue] = useState(AVERAGE);

  return (
    <RatingGroup
      label="Average of 128 reviews"
      allowHalf
      readOnly
      value={value}
      onValueChange={setValue}
    />
  );
};
