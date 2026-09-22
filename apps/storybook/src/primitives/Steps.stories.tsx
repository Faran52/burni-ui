import { Card, Steps } from '@linteljs/ui-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const steps = [
  {
    title: 'Scope',
    note: 'Which sessions',
    content: 'Every session under ~/Projects/ai-manager, including archived runs.',
  },
  {
    title: 'Schedule',
    note: 'When it runs',
    content: 'Nightly at 02:00 local time, and again on demand.',
  },
  {
    title: 'Review',
    note: 'What it will do',
    content: '1,284 turns to index, 41 documents to prune.',
  },
];

const meta = {
  title: 'Primitives/Steps',
  component: Steps,
  tags: ['autodocs'],

  args: {
    steps,
    step: 0,
    linear: false,
    orientation: 'horizontal',
    prevLabel: 'Back',
    nextLabel: 'Next',
    onStepChange: fn(),
    onStepComplete: fn(),
  },

  argTypes: {
    steps: { table: { disable: true } },
    step: {
      control: { type: 'number' },
      description: 'Controlled. Leave it off and the machine owns where the reader is.',
    },
    defaultStep: { table: { disable: true } },
    linear: {
      control: 'boolean',
      description: 'The steps are taken in order: a later trigger is not a shortcut.',
    },
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
    prevLabel: { control: 'text' },
    nextLabel: { control: 'text' },
    isStepValid: {
      description: 'Blocks forward movement out of a step that is not finished.',
      table: { disable: true },
    },
    isStepSkippable: { table: { disable: true } },
    onStepChange: { table: { disable: true } },
    onStepComplete: { table: { disable: true } },
    onStepInvalid: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <Steps
          {...args}
          onStepChange={(step) => {
            updateArgs({ step });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof Steps>;

export default meta;

export const Playground: Story = {};

export const Linear: Story = {
  args: { linear: true },
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
};

export const PartWayThrough: Story = {
  args: { step: 2 },
};

export const Complete: Story = {
  args: { step: 3 },
};

// The first step is not finished, so the machine refuses to leave it.
export const WithAnInvalidStep: Story = {
  args: {
    linear: true,
    isStepValid: (index) => {
      return index !== 0;
    },
  },
};

export const OnACard: Story = {
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <Card title="New indexing run">
          <Steps
            {...args}
            onStepChange={(step) => {
              updateArgs({ step });
            }}
          />
        </Card>
      </div>
    );
  },
};
