import { Input, InputGroup } from '@burni-ui/react';
import { useState } from 'react';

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
        onInput={setValue}
      />
    </InputGroup>
  );
};
