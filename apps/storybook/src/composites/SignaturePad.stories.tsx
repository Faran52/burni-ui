import { SignaturePad, type SignaturePadProps } from '@burni-ui/react';
import { type FC, useState } from 'react';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const SIGNED = [
  'M40 92C58 44 82 28 88 44C94 62 60 104 72 106C88 108 104 66 116 66C126 66 108 104 122 104C138 104 150 70 162 72'
  + 'C172 74 158 102 172 102C196 102 214 60 300 78L300 80C216 64 198 105 171 105C154 105 168 76 161 75'
  + 'C152 74 140 107 121 107C104 107 122 70 115 69C106 70 90 111 71 109C54 106 90 62 85 46C80 34 60 48 43 93Z',
];

const HeldSignature: FC<SignaturePadProps> = (props) => {
  const [value, setValue] = useState(props.value);

  return (
    <SignaturePad
      {...props}
      value={value}
      onValueChange={setValue}
    />
  );
};

const meta = {
  title: 'Composites/SignaturePad',
  component: SignaturePad,
  tags: ['autodocs'],

  args: {
    label: 'Signature',
    hideLabel: false,
    value: [],
    onValueChange: fn(),
    readOnly: false,
    disabled: false,
  },

  argTypes: {
    value: {
      control: false,
      description: 'Controlled: the strokes, each the d of an SVG path on a pad of 360 by 144.',
    },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    clearLabel: { control: 'text' },
    name: {
      control: 'text',
      description: 'Posts the signature as an SVG data URL. A control with no name posts nothing.',
    },
    form: { control: 'text' },
    readOnly: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: INVALID_CONTROL,
    hint: {
      control: 'text',
      description: 'Guidance, wired as aria-describedby.',
    },
    error: {
      control: 'text',
      description: 'Wired as aria-errormessage. Passing one is what makes the field invalid.',
    },
    onValueChange: { table: { disable: true } },
  },

  render: (args) => {
    return <HeldSignature {...args} />;
  },
} satisfies Meta<typeof SignaturePad>;

export default meta;

export const Playground: Story = {
  args: { hint: 'Sign with a finger, a pen or the pointer.' },
};

export const Signed: Story = {
  args: { value: SIGNED },
};

export const Invalid: Story = {
  args: { error: 'Sign to go on.' },
};

export const ReadOnly: Story = {
  args: {
    value: SIGNED,
    readOnly: true,
  },
};

export const Disabled: Story = {
  args: {
    value: SIGNED,
    disabled: true,
  },
};
