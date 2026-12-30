import {
  Button,
  Checkbox,
  Input,
  Popover,
  Stack,
  Switch,
} from '@burni-ui/react';
import { useState } from 'react';

// A few controls beside the button that opened them.
export const Basic = () => {
  const [failed, setFailed] = useState(false);

  return (
    <Popover trigger="Filters" title="Filters">
      <Switch
        label="Failed only"
        showLabel
        checked={failed}
        onCheckedChange={setFailed}
      />
    </Popover>
  );
};

// A note under the title, for what the controls cannot say.
export const WithForm = () => {
  const [name, setName] = useState('');
  return (
    <Popover
      trigger="Save view"
      title="Save view"
      note="It shows up in your sidebar."
    >
      <Stack gap="md" align="stretch">
        <Input
          label="Name"
          value={name}
          onValueChange={setName}
        />
        <Button variant="primary">Save</Button>
      </Stack>
    </Popover>
  );
};

// It turns to the other side when there is no room.
export const Placement = () => {
  return (
    <Stack
      direction="row"
      gap="sm"
      wrap
    >
      {SIDES
        .map((side) => {
          return (
            <Popover
              key={side}
              trigger={side}
              title={`On the ${side}`}
              placement={side}
            >
              Escape closes it.
            </Popover>
          );
        })}
    </Stack>
  );
};

const SIDES = [
  'top',
  'right',
  'bottom',
  'left',
] as const;

// Modal keeps the focus inside, and the page behind it still.
export const Modal = () => {
  const [agreed, setAgreed] = useState(false);
  return (
    <Popover
      trigger="Permissions"
      title="Permissions"
      modal
    >
      <Checkbox
        label="Let it read my files"
        checked={agreed}
        onCheckedChange={(checked) => {
          setAgreed(checked === true);
        }}
      />
    </Popover>
  );
};
