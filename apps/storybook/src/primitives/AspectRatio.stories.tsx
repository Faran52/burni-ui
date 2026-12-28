import { AspectRatio, Card } from '@linteljs/design-react';

import THUMB from '../../assets/svgs/thumb.svg';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';

type Story = StoryObj<typeof meta>;

const style = {
  display: 'grid',
  placeItems: 'center',
  fontSize: 'var(--text-body)',
  color: 'var(--muted-foreground)',
  background: 'var(--muted)',
};
const Wash = (
  <div
    style={style}
  >
    The child fills the box
  </div>
);

const SHAPES = {
  videoWidth: 16,
  ultrawideWidth: 21,
  wideHeight: 9,
  portraitWidth: 3,
  portraitHeight: 4,
};
const RATIOS = {
  video: SHAPES.videoWidth / SHAPES.wideHeight,
  ultrawide: SHAPES.ultrawideWidth / SHAPES.wideHeight,
  portrait: SHAPES.portraitWidth / SHAPES.portraitHeight,
};

const meta = {
  title: 'Primitives/AspectRatio',
  component: AspectRatio,
  tags: ['autodocs'],

  args: {
    ratio: RATIOS.video,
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
  args: { ratio: RATIOS.portrait },
};

export const Ultrawide: Story = {
  args: { ratio: RATIOS.ultrawide },
};

const imgStyle: CSSProperties = { objectFit: 'cover' };

export const HoldingAnImage: Story = {
  args: {
    children: (
      <img
        src={THUMB}
        alt="A wash of colour"
        style={imgStyle}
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
