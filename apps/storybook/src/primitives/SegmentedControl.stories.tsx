import { SegmentedControl, type SegmentedControlProps } from '@burni-ui/react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { FC } from 'react';

type Story = StoryObj<typeof meta>;

// A concrete instantiation, because Storybook reads the prop types off the component it is given.
const StringSegmentedControl: FC<SegmentedControlProps<string>> = SegmentedControl;

const meta = {
  title: 'Primitives/SegmentedControl',
  component: StringSegmentedControl,
  tags: ['autodocs'],

  args: {
    label: 'Scope',
    value: 'all',
    animated: true,
    fill: false,
    disabled: false,
    options: [
      {
        value: 'all',
        label: 'All',
      },
      {
        value: 'mine',
        label: 'Mine',
      },
      {
        value: 'shared',
        label: 'Shared',
      },
    ],
    onValueChange: fn(),
  },

  argTypes: {
    label: { control: 'text' },
    value: {
      control: 'inline-radio',
      options: [
        'all',
        'mine',
        'shared',
      ],
    },
    animated: {
      control: 'boolean',
      description: 'The travelling thumb. A thumb with nowhere to travel is a fill.',
    },
    fill: {
      control: 'boolean',
      description: 'Takes the container width and shares it between the options, rather than hugging them.',
    },
    disabled: {
      control: 'boolean',
      description: 'Dims the labels and keeps the selected fill, so what is chosen can still be read.',
    },
    options: {
      control: 'object',
      description: 'Two to four. Past that it is a Select.',
    },
    onValueChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <SegmentedControl
        {...args}
        onValueChange={(value) => {
          updateArgs({ value });
        }}
      />
    );
  },
} satisfies Meta<typeof StringSegmentedControl>;

export default meta;

export const Playground: Story = {};

export const Fill: Story = {
  args: { fill: true },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <SegmentedControl
          {...args}
          onValueChange={(value) => {
            updateArgs({ value });
          }}
        />
      </div>
    );
  },
};

export const Static: Story = {
  args: { animated: false },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const TwoOptions: Story = {
  args: {
    label: 'Material tier',
    value: 'chrome',
    options: [
      {
        value: 'chrome',
        label: 'Chrome',
      },
      {
        value: 'flat',
        label: 'Flat',
      },
    ],
  },
  argTypes: {
    value: {
      control: 'inline-radio',
      options: ['chrome', 'flat'],
    },
  },
};

export const FourOptions: Story = {
  args: {
    label: 'Window',
    value: 'day',
    options: [
      {
        value: 'hour',
        label: 'Hour',
      },
      {
        value: 'day',
        label: 'Day',
      },
      {
        value: 'week',
        label: 'Week',
      },
      {
        value: 'month',
        label: 'Month',
      },
    ],
  },
  argTypes: {
    value: {
      control: 'inline-radio',
      options: [
        'hour',
        'day',
        'week',
        'month',
      ],
    },
  },
};
