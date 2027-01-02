import {
  Button,
  Card,
  Carousel,
} from '@burni-ui/react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const releases = [
  {
    value: '2.4',
    content: <Card title="Version 2.4">Search looks inside log files.</Card>,
  },
  {
    value: '2.3',
    content: <Card title="Version 2.3">A build can be started again from any step.</Card>,
  },
  {
    value: '2.2',
    content: <Card title="Version 2.2">Tokens expire after ninety days.</Card>,
  },
  {
    value: '2.1',
    content: <Card title="Version 2.1">The queue shows who is waiting.</Card>,
  },
  {
    value: '2.0',
    content: <Card title="Version 2.0">Every project has its own secrets.</Card>,
  },
];

const withActions = releases
  .map(({ value, content }) => {
    const slide = {
      value,
      content: (
        <>
          {content}
          <Button size="sm">{`Read about ${value}`}</Button>
        </>
      ),
    };

    return slide;
  });

const FULL = { height: '100%' };
const SCREEN = { height: '100dvh' };

const scenes = [
  ['Dawn', 'linear-gradient(#2b4c7e, #f2b880)'],
  ['Noon', 'linear-gradient(#f7fbff, #ffffff)'],
  ['Dusk', 'linear-gradient(#5b2a86, #ff8c61)'],
  ['Night', 'linear-gradient(#05070d, #000000)'],
  ['Forest', 'repeating-linear-gradient(45deg, #0b3d20 0 12px, #d7f5c9 12px 24px)'],
]
  .map(([value = '', background]) => {
    const look = {
      ...FULL,
      background,
    };
    const slide = {
      value,
      content: <div style={look} />,
    };

    return slide;
  });

const meta = {
  title: 'Data display/Carousel',
  component: Carousel,
  tags: ['autodocs'],

  args: {
    label: 'Releases',
    items: releases,
    slidesPerPage: 1,
  },

  argTypes: {
    items: { table: { disable: true } },
    label: { control: 'text' },
    slidesPerPage: { control: 'number' },
    page: { table: { disable: true } },
    defaultPage: { control: 'number' },
    edgeToEdge: { control: 'boolean' },
    autoplay: {
      control: 'number',
      description: 'Milliseconds each page stands. Omit it and nothing moves by itself.',
    },
    previousLabel: { control: 'text' },
    nextLabel: { control: 'text' },
    pauseLabel: { control: 'text' },
    playLabel: { control: 'text' },
    slideLabel: { table: { disable: true } },
    pageLabel: { table: { disable: true } },
  },
} satisfies Meta<typeof Carousel>;

export default meta;

export const Playground: Story = {};

export const SeveralPerPage: Story = {
  args: { slidesPerPage: 2 },
};

export const WithActions: Story = {
  args: { items: withActions },
};

export const Rotating: Story = {
  args: { autoplay: 5000 },
};

export const StartsInTheMiddle: Story = {
  args: { defaultPage: 2 },
};

export const EdgeToEdge: Story = {
  parameters: { layout: 'fullscreen' },
  args: {
    label: 'Scenes',
    items: scenes,
    defaultPage: 2,
    edgeToEdge: true,
  },

  render: (args) => {
    return (
      <div style={SCREEN}>
        <Carousel {...args} />
      </div>
    );
  },
};
