import { PaneDivider, type PaneDividerProps } from '@linteljs/design-react';
import { type FC, useState } from 'react';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

interface FillerProps {
  readonly title: string;
  readonly lines: number;
}

const Filler: FC<FillerProps> = ({ title, lines }) => {
  const style = { padding: '12px' };

  return (
    <div style={style}>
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

const SPLIT = {
  list: 30,
  detail: 70,
};
const THREE_WAY = {
  side: 25,
  centre: 50,
};
const HELD = {
  first: 40,
  second: 60,
};

const meta = {
  title: 'Primitives/PaneDivider',
  component: PaneDivider,
  tags: ['autodocs'],

  args: {
    label: 'Resize the session list',
    orientation: 'horizontal',
    defaultSize: [SPLIT.list, SPLIT.detail],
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
    const style = { height: '320px' };

    return (
      <div style={style}>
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
    defaultSize: [
      THREE_WAY.side,
      THREE_WAY.centre,
      THREE_WAY.side,
    ],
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
  args: { size: [HELD.first, HELD.second] },
  render: (args) => {
    const style = { height: '320px' };

    return (
      <div style={style}>
        <HeldPaneDivider key={args.size?.join()} {...args} />
      </div>
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};
