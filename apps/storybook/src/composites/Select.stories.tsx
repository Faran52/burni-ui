import { Select, Spinner } from '@burni-ui/react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import {
  AGENTS,
  INVALID_CONTROL,
  MANY_OPTIONS,
} from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Composites/Select',
  component: Select,
  tags: ['autodocs'],

  args: {
    options: AGENTS,
    value: 'cc',
    label: 'Agent',
    placeholder: 'Choose',
    hideLabel: false,
    size: 'md',
    disabled: false,
    async: false,
    onValueChange: fn(),
  },

  argTypes: {
    options: { control: 'object' },
    value: { control: 'text' },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    placeholder: { control: 'text' },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    disabled: { control: 'boolean' },
    invalid: INVALID_CONTROL,
    hint: { control: 'text' },
    error: {
      control: 'text',
      description: 'Wired as aria-errormessage. Passing one is what makes the field invalid.',
    },
    async: {
      control: 'boolean',
      description: 'Windows the list instead of drawing it whole.',
    },
    loading: {
      description: 'A first load: replaces the list rather than showing an empty one.',
      table: { disable: true },
    },
    onValueChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <Select
          {...args}
          onValueChange={(value) => {
            updateArgs({ value });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof Select>;

export default meta;

export const Playground: Story = {};

export const Empty: Story = {
  args: { value: null },
};

export const Small: Story = {
  args: { size: 'sm' },
};

export const LabelHidden: Story = {
  args: { hideLabel: true },
};

export const LongLabel: Story = {
  args: {
    options: [
      ...AGENTS,
      {
        value: 'long',
        label: 'A self-hosted agent behind the corporate proxy in the Frankfurt region',
      },
      {
        value: 'aider',
        label: 'Aider',
      },
    ],
    value: 'long',
  },
};

export const NoDetail: Story = {
  args: {
    options: [
      ...AGENTS
        .map((option) => {
          const item = {
            value: option.value,
            label: option.label,
            group: option.group,
            disabled: option.disabled,
          };

          return item;
        }),
      {
        value: 'long',
        label: 'A self-hosted agent behind the corporate proxy in the Frankfurt region',
      },
    ],
    value: 'long',
  },
};

export const Grouped: Story = {
  args: {
    options: AGENTS,
    value: 'zed',
  },
};

export const Flat: Story = {
  args: {
    options: AGENTS
      .map(({ value, label }) => {
        const option = {
          value,
          label,
        };

        return option;
      }),
  },
};

export const WithHint: Story = {
  args: { hint: 'Only agents with an index are listed.' },
};

export const Invalid: Story = {
  args: {
    value: null,
    error: 'An agent is required.',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Loading: Story = {
  args: {
    options: [],
    value: null,
    loading: (
      <>
        <Spinner size="sm" />
        Fetching sessions
      </>
    ),
  },
};

export const NoOptions: Story = {
  args: {
    options: [],
    value: null,
  },
};

export const Virtualised: Story = {
  args: {
    async: true,
    options: MANY_OPTIONS,
    value: null,
    label: 'Pick one of five thousand',
  },
};
