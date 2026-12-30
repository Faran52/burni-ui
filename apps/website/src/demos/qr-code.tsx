import {
  Input,
  QRCode,
  Stack,
} from '@burni-ui/react';
import { useState } from 'react';

const LARGE = 240;

// The label says where the code leads.
export const Basic = () => {
  return <QRCode value="https://burni.dev" label="Opens burni.dev" />;
};

// The size is the whole square, with the quiet edge a scanner needs.
export const Size = () => {
  return (
    <QRCode
      value="WIFI:T:WPA;S:Guests;P:open sesame;;"
      label="Joins the guest Wi-Fi"
      size={LARGE}
    />
  );
};

// The code follows its value.
export const Live = () => {
  const [value, setValue] = useState('Hello');

  return (
    <Stack>
      <Input
        label="Text"
        value={value}
        onValueChange={setValue}
      />
      <QRCode value={value} label="The text above" />
    </Stack>
  );
};
