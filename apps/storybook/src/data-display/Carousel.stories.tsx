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
