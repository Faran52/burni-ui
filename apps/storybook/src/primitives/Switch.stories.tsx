import {
  Button,
  Stack,
  Switch,
} from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Switch',
  component: Switch,
  tags: ['autodocs'],

  args: {
    checked: true,
    label: 'Index new sessions',
    showLabel: true,
    busy: false,
    value: 'on',
    onChange: fn(),
  },

  argTypes: {
    checked: { control: 'boolean' },
    label: { control: 'text' },
    showLabel: {
      control: 'boolean',
      description: 'Hidden, the label stays the accessible name.',
    },
    busy: {
      control: 'boolean',
      description: 'Momentary, while a write is in flight.',
    },
    reason: {
      control: 'text',
      description: 'Why it cannot be changed, in words. Never opacity alone.',
    },
    error: { control: 'text' },
    name: {
      control: 'text',
      description: 'Submitted with the form, as a checkbox is.',
    },
    value: { control: 'text' },
    form: { control: 'text' },
    onChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <Switch
        {...args}
        onChange={(checked) => {
          updateArgs({ checked });
        }}
      />
    );
  },
} satisfies Meta<typeof Switch>;

export default meta;

export const Playground: Story = {};

export const LabelHidden: Story = {
  args: { showLabel: false },
};

export const Busy: Story = {
  args: { busy: true },
};

export const Blocked: Story = {
  args: { reason: 'The workspace is read only.' },
};

export const Invalid: Story = {
  args: {
    checked: false,
    error: 'Indexing has to be on to schedule a run.',
  },
};

export const InAForm: Story = {
  args: {
    name: 'indexing',
    value: 'enabled',
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <form
        className="bound"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <Stack gap="sm">
          <Switch
            {...args}
            onChange={(checked) => {
              updateArgs({ checked });
            }}
          />
          <Button type="submit">Submit</Button>
        </Stack>
      </form>
    );
  },
};
