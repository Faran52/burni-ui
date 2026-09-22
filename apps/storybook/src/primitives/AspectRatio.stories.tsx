import { AspectRatio, Card } from '@linteljs/ui-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const THUMB = 'data:image/svg+xml;utf8,'
  + '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 5">'
  + '<rect width="8" height="5" fill="%231a6fe0"/>'
  + '<circle cx="6" cy="1.4" r="1.8" fill="%232aa198"/></svg>';

const Wash = (
  <div
    style={{
      display: 'grid',
      placeItems: 'center',
      fontSize: 'var(--text-body)',
      color: 'var(--muted-foreground)',
      background: 'var(--muted)',
    }}
  >
    The child fills the box
  </div>
);

const meta = {
  title: 'Primitives/AspectRatio',
  component: AspectRatio,
  tags: ['autodocs'],

  args: {
    ratio: 16 / 9,
    children: Wash,
  },

  argTypes: {
    ratio: {
      control: { type: 'number' },
      description: 'Width over height. 16 / 9 for a video, 1 for a thumbnail, 4 / 3 for a screenshot.',
    },
    children: {
      description: 'One child, stretched to the box by the grid track. An image still owns its own object-fit.',
      table: { disable: true },
    },
    style: {
      description: 'The composition escape hatch, for a compiled style the kit does not name.',
      table: { disable: true },
    },
  },

  render: (args) => {
    return (
      <div className="bound">
        <AspectRatio {...args} />
      </div>
    );
  },
} satisfies Meta<typeof AspectRatio>;

export default meta;

export const Playground: Story = {};

export const Square: Story = {
  args: { ratio: 1 },
};

export const Portrait: Story = {
  args: { ratio: 3 / 4 },
};

export const Ultrawide: Story = {
  args: { ratio: 21 / 9 },
};

export const HoldingAnImage: Story = {
  args: {
    children: (
      <img
        src={THUMB}
        alt="A wash of colour"
        style={{ objectFit: 'cover' }}
      />
    ),
  },
};

export const InACard: Story = {
  render: (args) => {
    return (
      <div className="bound">
        <Card>
          <AspectRatio {...args} />
          <p>A thumbnail that keeps its shape whatever width the card gets.</p>
        </Card>
      </div>
    );
  },
};
