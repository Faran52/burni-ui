import {
  Checkbox,
  Fieldset,
  Input,
  Stack,
} from '@burni-ui/react';
import { useState } from 'react';

// One label and one hint for all of them.
export const Basic = () => {
  const [street, setStreet] = useState('12 Canal Road');
  const [city, setCity] = useState('Lahore');

  return (
    <Fieldset label="Delivery address" hint="We only deliver on weekdays.">
      <Input
        label="Street"
        value={street}
        onValueChange={setStreet}
      />
      <Input
        label="City"
        value={city}
        onValueChange={setCity}
      />
    </Fieldset>
  );
};

// Everything inside is disabled with it, and posts nothing.
export const Disabled = () => {
  const [collect, setCollect] = useState(true);
  const [street, setStreet] = useState('12 Canal Road');

  return (
    <Stack>
      <Checkbox
        label="I will collect it"
        checked={collect}
        onCheckedChange={(checked) => {
          setCollect(checked === true);
        }}
      />
      <Fieldset label="Delivery address" disabled={collect}>
        <Input
          label="Street"
          value={street}
          onValueChange={setStreet}
        />
      </Fieldset>
    </Stack>
  );
};

// One error can speak for the whole group.
export const Invalid = () => {
  const [street, setStreet] = useState('North Pole');

  return (
    <Fieldset label="Delivery address" error="No courier goes to this address.">
      <Input
        label="Street"
        value={street}
        onValueChange={setStreet}
      />
    </Fieldset>
  );
};
