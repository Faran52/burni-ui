import {
  Button,
  Input,
  InputGroup,
  Stack,
} from '@burni-ui/react';
import { useState } from 'react';

// Words before and after the field say what is fixed.
export const Basic = () => {
  const [value, setValue] = useState('burni');

  return (
    <InputGroup
      label="Address"
      before="https://"
      after=".dev"
    >
      <Input
        label="Subdomain"
        hideLabel
        value={value}
        onValueChange={setValue}
      />
    </InputGroup>
  );
};

// A button can end the field it acts on.
export const WithButton = () => {
  const [code, setCode] = useState('');
  return (
    <InputGroup label="Discount" after={<Button>Apply</Button>}>
      <Input
        label="Discount code"
        hideLabel
        placeholder="Discount code"
        value={code}
        onValueChange={setCode}
      />
    </InputGroup>
  );
};

// Give the group the size of the field in it.
export const Sizes = () => {
  const [weight, setWeight] = useState('12');
  return (
    <Stack gap="md" align="stretch">
      <InputGroup
        label="Small weight"
        size="sm"
        after="kg"
      >
        <Input
          label="Weight, small"
          hideLabel
          size="sm"
          value={weight}
          onValueChange={setWeight}
        />
      </InputGroup>
      <InputGroup label="Medium weight" after="kg">
        <Input
          label="Weight, medium"
          hideLabel
          value={weight}
          onValueChange={setWeight}
        />
      </InputGroup>
    </Stack>
  );
};
