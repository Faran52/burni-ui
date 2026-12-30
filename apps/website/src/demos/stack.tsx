import {
  Badge,
  Button,
  Input,
  Stack,
} from '@burni-ui/react';
import { useState } from 'react';

// A column is the default.
export const Column = () => {
  return (
    <Stack gap="sm" align="start">
      <Badge>First</Badge>
      <Badge>Second</Badge>
      <Badge>Third</Badge>
    </Stack>
  );
};

// Wrap lets a row run on to the next line when it is out of room.
export const Row = () => {
  return (
    <Stack
      direction="row"
      gap="md"
      wrap
    >
      <Badge>First</Badge>
      <Badge>Second</Badge>
      <Badge>Third</Badge>
    </Stack>
  );
};

// Four gaps, from what belongs together to what does not.
export const Gaps = () => {
  return (
    <Stack gap="md" align="start">
      {GAPS
        .map((gap) => {
          return (
            <Stack
              key={gap}
              direction="row"
              gap={gap}
            >
              <Badge>{gap}</Badge>
              <Badge>{gap}</Badge>
              <Badge>{gap}</Badge>
            </Stack>
          );
        })}
    </Stack>
  );
};

// Stretch gives every child the full width, which is what a form wants.
export const Form = () => {
  const [name, setName] = useState('');
  return (
    <Stack gap="md" align="stretch">
      <Input
        label="Name"
        value={name}
        onValueChange={setName}
      />
      <Stack direction="row" gap="sm">
        <Button variant="primary">Save</Button>
        <Button variant="ghost">Cancel</Button>
      </Stack>
    </Stack>
  );
};

const GAPS = [
  'xs',
  'sm',
  'md',
  'lg',
] as const;
