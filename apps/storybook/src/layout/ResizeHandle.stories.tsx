import {
  Material,
  ResizeHandle,
  type ResizeHandleProps,
} from '@burni-ui/react';
import { type FC, useState } from 'react';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const START = 220;
const REST = {
  flex: 1,
  minWidth: 0,
  minHeight: 0,
  padding: '12px',
};

// The app's part: it lays the panes out, and holds the size of one of them.
const Laid: FC<ResizeHandleProps> = (props) => {
  const {
    onResize,
    orientation,
    side,
  } = props;
  const [size, setSize] = useState(props.size);
  const across = orientation !== 'vertical';

  const frame = {
    display: 'flex',
    flexDirection: across ? 'row' : 'column',
    height: '320px',
  } as const;
  const paneStyle = {
    boxSizing: 'border-box',
    flex: '0 0 auto',
    overflow: 'hidden',
    padding: '12px',
    [across ? 'width' : 'height']: size,
  } as const;

  const pane = (
    <div style={paneStyle}>
      <strong>Sessions</strong>
      <p>{`${size.toFixed(0)} pixels`}</p>
    </div>
  );
  const rest = (
    <div style={REST}>
      <strong>Transcript</strong>
      <p>Takes what is left.</p>
    </div>
  );

  return (
    <div style={frame}>
      {side === 'end' ? rest : pane}
      <ResizeHandle
        {...props}
        size={size}
        onResize={(next) => {
          setSize(next);
          onResize(next);
        }}
      />
      {side === 'end' ? pane : rest}
    </div>
  );
};

const meta = {
  title: 'Layout/ResizeHandle',
  component: ResizeHandle,
  tags: ['autodocs'],

  args: {
    label: 'Resize the session list',
    size: START,
    minSize: 120,
    maxSize: 360,
    orientation: 'horizontal',
    side: 'start',
    keyboardResizeBy: 10,
    disabled: false,
    onResize: fn(),
    onResizeEnd: fn(),
  },

  argTypes: {
    label: {
      control: 'text',
      description: 'Names the handle for a screen reader.',
    },
    size: {
      control: 'number',
      description: 'The size of the pane in pixels. The app holds it.',
    },
    minSize: {
      control: 'number',
      description: 'The smallest the pane can be. Home goes to it.',
    },
    maxSize: {
      control: 'number',
      description: 'The largest the pane can be. End goes to it.',
    },
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
      description: 'Horizontal is for panes side by side, with the handle upright.',
    },
    side: {
      control: 'inline-radio',
      options: ['start', 'end'],
      description: 'The side of the handle the sized pane is on.',
    },
    keyboardResizeBy: {
      control: 'number',
      description: 'Pixels per arrow press.',
    },
    disabled: {
      control: 'boolean',
      description: 'Drops the tab stop as well as the drag.',
    },
    onResize: { table: { disable: true } },
    onResizeEnd: { table: { disable: true } },
  },

  render: (args) => {
    return <Laid key={args.size} {...args} />;
  },
} satisfies Meta<typeof ResizeHandle>;

export default meta;

export const Playground: Story = {};

export const PaneAtTheEnd: Story = {
  args: { side: 'end' },
};

export const Vertical: Story = {
  args: {
    orientation: 'vertical',
    size: 140,
    minSize: 80,
    maxSize: 240,
  },
};

export const RightToLeft: Story = {
  render: (args) => {
    return (
      <Material dir="rtl">
        <Laid key={args.size} {...args} />
      </Material>
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};
