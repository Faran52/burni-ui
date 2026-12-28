import { PaneDivider } from '@linteljs/design-react';
import { useState } from 'react';
import { fn } from 'storybook/test';

import type { PaneDividerProps } from '@linteljs/design-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { FC } from 'react';

type Story = StoryObj<typeof meta>;

interface FillerProps {
  readonly title: string;
  readonly lines: number;
}

const Filler: FC<FillerProps> = ({ title, lines }) => {
  return (
    <div style={{ padding: '12px' }}>
      <strong>{title}</strong>
      {Array.from({ length: lines }, (_, index) => {
        return (
          <p key={index}>
            Line
            {index + 1}
            {' '}
            of something long enough to scroll.
          </p>
        );
      })}
    </div>
  );
};

const meta = {
  title: 'Primitives/PaneDivider',
  component: PaneDivider,
  tags: ['autodocs'],

  args: {
    label: 'Resize the session list',
    orientation: 'horizontal',
    defaultSize: [30, 70],
    disabled: false,
    onResize: fn(),
    panes: [
      {
        id: 'list',
        content: <Filler title="Sessions" lines={12} />,
        minSize: 18,
      },
      {
        id: 'detail',
        content: <Filler title="Transcript" lines={24} />,
        minSize: 30,
      },
    ],
  },

  argTypes: {
    label: {
      control: 'text',
      description: 'Names every handle. Numbered from the start when there are more than two panes.',
    },
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
      description: 'Horizontal puts the panes side by side and the handle upright.',
    },
    defaultSize: {
      description: 'Percentages, one per pane. The machine owns them from there.',
      table: { disable: true },
    },
    size: {
      description: 'Controlled percentages, for a layout the app persists.',
      table: { disable: true },
    },
    keyboardResizeBy: {
      control: { type: 'number' },
      description: 'Pixels per arrow press. Shift always moves ten.',
    },
    disabled: {
      control: 'boolean',
      description: 'Drops the tab stop as well as the drag.',
    },
    panes: { table: { disable: true } },
    onResize: { table: { disable: true } },
    onResizeStart: { table: { disable: true } },
    onResizeEnd: { action: 'resize end' },
    onCollapse: { action: 'collapse' },
    onExpand: { action: 'expand' },
  },

  render: (args) => {
    return (
      <div style={{ height: '320px' }}>
        <PaneDivider {...args} />
      </div>
    );
  },
} satisfies Meta<typeof PaneDivider>;

export default meta;

export const Playground: Story = {};

export const Vertical: Story = {
  args: {
    orientation: 'vertical',
    label: 'Resize the transcript',
  },
};

export const ThreePanes: Story = {
  args: {
    label: 'Resize pane',
    defaultSize: [25, 50, 25],
    panes: [
      {
        id: 'list',
        content: <Filler title="Sessions" lines={12} />,
        minSize: 15,
      },
      {
        id: 'detail',
        content: <Filler title="Transcript" lines={24} />,
        minSize: 25,
      },
      {
        id: 'meta',
        content: <Filler title="Metadata" lines={8} />,
        minSize: 15,
      },
    ],
  },
};

export const Collapsible: Story = {
  args: {
    panes: [
      {
        id: 'list',
        content: <Filler title="Sessions" lines={12} />,
        minSize: 18,
        collapsible: true,
        collapsedSize: 0,
      },
      {
        id: 'detail',
        content: <Filler title="Transcript" lines={24} />,
        minSize: 30,
      },
    ],
  },
};

// A drag lives in React state: through updateArgs every move re-rendered the Controls panel too.
const HeldPaneDivider: FC<PaneDividerProps> = (props) => {
  const [size, setSize] = useState(props.size);

  return (
    <PaneDivider
      {...props}
      size={size}
      onResize={setSize}
    />
  );
};

export const Controlled: Story = {
  args: { size: [40, 60] },
  render: (args) => {
    return (
      <div style={{ height: '320px' }}>
        <HeldPaneDivider key={args.size?.join()} {...args} />
      </div>
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};
