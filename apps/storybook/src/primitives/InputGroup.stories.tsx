import {
  Button,
  Input,
  InputGroup,
} from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

interface StoryArgs {
  readonly value: string;
}

const meta = {
  title: 'Primitives/InputGroup',
  component: InputGroup,
  tags: ['autodocs'],

  args: {
    label: 'Endpoint',
    size: 'md',
    before: 'https://',
    children: null,
  },

  argTypes: {
    label: {
      control: 'text',
      description: 'Required: the field label names the field, and this names the composition.',
    },
    before: {
      control: 'text',
      description: 'A leading addon. It takes only the width it needs.',
    },
    after: {
      description: 'A trailing addon: a unit, or the button the field feeds.',
      table: { disable: true },
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
      description: 'Lines a bare addon up with the control rather than the label above it.',
    },
    children: { table: { disable: true } },
  },

  render: function Render(args) {
    const [{ value }, updateArgs] = useArgs<StoryArgs>();

    return (
      <div className="bound">
        <InputGroup {...args}>
          <Input
            value={value}
            label="Host"
            hideLabel
            placeholder="api.example.com"
            size={args.size}
            onInput={(next) => {
              updateArgs({ value: next });
            }}
          />
        </InputGroup>
      </div>
    );
  },
} satisfies Meta<typeof InputGroup>;

export default meta;

export const Playground: Story = {};

export const TrailingUnit: Story = {
  args: {
    label: 'Retention',
    before: undefined,
    after: 'days',
  },
};

export const BothEnds: Story = {
  args: {
    label: 'Endpoint',
    before: 'https://',
    after: '/v1',
  },
};

export const WithAButton: Story = {
  args: {
    label: 'Search sessions',
    before: undefined,
    after: <Button variant="primary">Search</Button>,
  },
};

export const Small: Story = {
  args: { size: 'sm' },
};
