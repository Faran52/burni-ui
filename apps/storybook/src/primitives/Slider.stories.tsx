import {
  Button,
  Slider,
  Stack,
} from '@linteljs/ui-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Slider',
  component: Slider,
  tags: ['autodocs'],

  args: {
    value: 62,
    label: 'Retention',
    min: 0,
    max: 100,
    step: 1,
    disabled: false,
    onChange: fn(),
  },

  argTypes: {
    value: { control: { type: 'number' } },
    label: { control: 'text' },
    min: { control: { type: 'number' } },
    max: { control: { type: 'number' } },
    step: { control: { type: 'number' } },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
    name: {
      control: 'text',
      description: 'Names the machine hidden input, so the value reaches a form submission.',
    },
    form: { control: 'text' },
    hint: { control: 'text' },
    error: {
      control: 'text',
      description: 'Wired as aria-errormessage. Passing one is what makes the field invalid.',
    },
    formatValue: {
      description: 'Renders the figure. Absent prints nothing.',
      table: { disable: true },
    },
    onCommit: { action: 'commit' },
    onChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <Slider
          {...args}
          onChange={(value) => {
            updateArgs({ value });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof Slider>;

export default meta;

export const Playground: Story = {};

export const WithFigure: Story = {
  args: {
    formatValue: (value) => {
      return `${String(Math.round(value))} days`;
    },
  },
};

export const Stepped: Story = {
  args: {
    value: 25,
    min: 0,
    max: 50,
    step: 5,
    formatValue: (value) => {
      return String(value);
    },
  },
};

export const WithHint: Story = {
  args: { hint: 'Transcripts older than this are moved to cold storage.' },
};

export const Invalid: Story = {
  args: {
    value: 0,
    error: 'Retention has to be at least one day.',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const InAForm: Story = {
  args: {
    name: 'retention',
    formatValue: (value) => {
      return `${String(Math.round(value))} days`;
    },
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
          <Slider
            {...args}
            onChange={(value) => {
              updateArgs({ value });
            }}
          />
          <Button type="submit">Submit</Button>
        </Stack>
      </form>
    );
  },
};
