import {
  Button,
  Card,
  Stack,
  Tour,
  type TourStep,
} from '@burni-ui/react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const byId = (id: string) => {
  return (): HTMLElement | null => {
    return document.querySelector<HTMLElement>(`#${id}`);
  };
};

const STEPS: readonly TourStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to your runs',
    detail: 'Three stops, and you can leave at any of them.',
  },
  {
    id: 'new',
    title: 'Start a run',
    detail: 'Pick an agent and a folder, and it goes to work.',
    target: byId('tour-new'),
  },
  {
    id: 'list',
    title: 'Watch it work',
    detail: 'Every run stands here, the newest first.',
    target: byId('tour-list'),
    placement: 'right-start',
  },
];

const LIST_STEP = STEPS.slice(2);

const LOST: readonly TourStep[] = [
  {
    id: 'lost',
    title: 'Your archive',
    detail: 'Finished runs move to the archive once there are any.',
    target: byId('tour-archive'),
  },
];

const meta = {
  title: 'Composites/Tour',
  component: Tour,
  tags: ['autodocs'],

  args: {
    open: false,
    steps: STEPS,
    closeOnEscape: true,
    closeOnInteractOutside: false,
    keyboardNavigation: true,
    preventInteraction: false,
    previousLabel: 'Back',
    nextLabel: 'Next',
    skipLabel: 'Skip',
    doneLabel: 'Done',
    onClose: fn(),
    onStepChange: fn(),
  },

  argTypes: {
    open: { control: false },
    className: { control: false },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    const show = () => {
      updateArgs({ open: true });
    };

    const hide = () => {
      args.onClose();
      updateArgs({ open: false });
    };

    return (
      <Stack gap="md" align="start">
        <Button onClick={show}>Show me round</Button>
        <Button id="tour-new" variant="primary">New run</Button>
        <Card id="tour-list">Twelve runs, two of them at work.</Card>
        <Tour {...args} onClose={hide} />
      </Stack>
    );
  },
} satisfies Meta<typeof Tour>;

export default meta;

// Opens in the middle, then points at one part after another.
export const Basic: Story = {
  argTypes: { open: { control: 'boolean' } },
};

export const Pointing: Story = {
  args: {
    open: true,
    steps: LIST_STEP,
  },
};

// Its target is not on the page, so the step stands in the middle.
export const MissingTarget: Story = {
  args: {
    open: true,
    steps: LOST,
  },
};
