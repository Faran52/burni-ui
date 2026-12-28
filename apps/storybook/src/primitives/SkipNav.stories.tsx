import { SkipNav, Stack } from '@linteljs/design-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/SkipNav',
  component: SkipNav,
  tags: ['autodocs'],

  args: { targetId: 'content' },

  argTypes: {
    targetId: {
      control: 'text',
      description: 'The id of whatever the reader is trying to reach. The app puts it on the element.',
    },
    children: {
      control: 'text',
      description: 'Defaults to "Skip to content".',
    },
  },

  render: (args) => {
    return (
      <Stack gap="sm">
        <SkipNav {...args} />
        <p>Press Tab. The link is invisible until it has focus, then it parks at the top left.</p>
        <nav className="row">
          <a href="#sessions">Sessions</a>
          <a href="#agents">Agents</a>
          <a href="#settings">Settings</a>
        </nav>
        <main id="content" tabIndex={-1}>
          <h2>Content</h2>
          <p>Where the skip link lands.</p>
        </main>
      </Stack>
    );
  },
} satisfies Meta<typeof SkipNav>;

export default meta;

export const Playground: Story = {};

export const OwnWords: Story = {
  args: {
    targetId: 'content',
    children: 'Skip the navigation',
  },
};
