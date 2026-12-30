import { Input, Stack } from '@burni-ui/react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';
import { Mark } from '../partials/Mark.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Inputs/Input',
  component: Input,
  tags: ['autodocs'],

  args: {
    value: '~/Projects/ai-manager',
    label: 'Workspace',
    hideLabel: false,
    size: 'md',
    literal: false,
    disabled: false,
    clearLabel: 'Clear',
    onValueChange: fn(),
  },

  argTypes: {
    value: { control: 'text' },
    label: {
      control: 'text',
      description: 'Required. Rendered visibly, or as the accessible name when hidden.',
    },
    hideLabel: { control: 'boolean' },
    placeholder: {
      control: 'text',
      description: 'Never a substitute for the label.',
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    literal: {
      control: 'boolean',
      description: 'Mono, for a value out of a file rather than prose.',
    },
    invalid: INVALID_CONTROL,
    disabled: { control: 'boolean' },
    hint: {
      control: 'text',
      description: 'Guidance, wired as aria-describedby.',
    },
    error: {
      control: 'text',
      description: 'Wired as aria-errormessage. Passing one is what makes the field invalid.',
    },
    clearLabel: { control: 'text' },
    mark: {
      control: 'select',
      options: [
        'none',
        'search',
        'folder',
      ],
      mapping: {
        none: undefined,
        search: <Mark name="search" />,
        folder: <Mark name="folder" />,
      },
      description: 'A leading glyph, inside the ring.',
    },
    trailing: {
      control: 'text',
      description: 'At the end of the field, after the clear button. A unit, a shortcut or a button.',
    },
    onClear: { table: { disable: true } },
    onEnter: { action: 'enter' },
    onValueChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <Input
          {...args}
          onValueChange={(value) => {
            updateArgs({ value });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof Input>;

export default meta;

export const Playground: Story = {};

export const Sizes: Story = {
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <Stack className="bound">
        <Input
          {...args}
          size="sm"
          label="Small"
          onValueChange={(value) => {
            updateArgs({ value });
          }}
        />
        <Input
          {...args}
          size="md"
          label="Medium"
          onValueChange={(value) => {
            updateArgs({ value });
          }}
        />
      </Stack>
    );
  },
};

export const Literal: Story = {
  args: {
    literal: true,
    mark: <Mark name="search" />,
  },
};

export const Trailing: Story = {
  args: {
    value: '30',
    label: 'Timeout',
    trailing: 'seconds',
  },
};

export const Clearable: Story = {
  args: { placeholder: 'Filter sessions' },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <Input
          {...args}
          onValueChange={(value) => {
            updateArgs({ value });
          }}
          onClear={() => {
            updateArgs({ value: '' });
          }}
        />
      </div>
    );
  },
};

export const MarkAndClear: Story = {
  args: {
    label: 'Filter sessions',
    hideLabel: true,
    value: 'claude',
    placeholder: 'Filter sessions',
    mark: <Mark name="search" />,
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <Input
          {...args}
          onValueChange={(value) => {
            updateArgs({ value });
          }}
          onClear={() => {
            updateArgs({ value: '' });
          }}
        />
      </div>
    );
  },
};

export const WithHint: Story = {
  args: {
    value: '',
    label: 'Name',
    placeholder: 'Untitled',
    hint: 'Shown in the sidebar.',
  },
};

export const Invalid: Story = {
  args: {
    value: '',
    label: 'Name',
    placeholder: 'Untitled',
    hint: 'Shown in the sidebar.',
    error: 'A name is required.',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const HiddenLabel: Story = {
  args: {
    hideLabel: true,
    value: '',
    label: 'Search sessions',
    placeholder: 'Search sessions',
    mark: <Mark name="search" />,
  },
};
