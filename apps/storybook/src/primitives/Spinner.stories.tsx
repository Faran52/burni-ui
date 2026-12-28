import { Button, Spinner } from '@linteljs/design-react';

import { Mark } from '../partials/Mark.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const SIZES = [
  'sm',
  'md',
  'lg',
  'xl',
] as const;

const meta = {
  title: 'Primitives/Spinner',
  component: Spinner,
  tags: ['autodocs'],

  args: {
    size: 'md',
    label: 'Reading session history',
  },

  argTypes: {
    size: {
      control: 'inline-radio',
      options: SIZES,
      description: 'Omit it inside a control and the control decides.',
    },
    label: {
      control: 'text',
      description: 'Only when it stands alone. Beside a word that says it, the ring is decorative.',
    },
    children: { table: { disable: true } },
  },
} satisfies Meta<typeof Spinner>;

export default meta;

export const Playground: Story = {};

export const Sizes: Story = {
  render: (args) => {
    return (
      <div className="row">
        {SIZES
          .map((size) => {
            return (
              <Spinner
                key={size}
                {...args}
                size={size}
              />
            );
          })}
      </div>
    );
  },
};

export const WithGlyph: Story = {
  args: { size: 'xl' },
  render: (args) => {
    return <Spinner {...args}><Mark name="folder" /></Spinner>;
  },
};

// Nothing here takes the Spinner's own args: a control that can be busy draws its own, sized from
// the control. That is the whole point of the case.
export const Decorative: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    return (
      <div className="row">
        <Button variant="primary" busy>Saving</Button>
        <Button size="sm" busy>Saving</Button>
      </div>
    );
  },
};
