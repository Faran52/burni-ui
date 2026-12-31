import { ResizeHandle } from '@burni-ui/react';
import { useState } from 'react';

const ROW = {
  display: 'flex',
  height: '11rem',
};
const COLUMN = {
  display: 'flex',
  flexDirection: 'column',
  height: '14rem',
} as const;
const REST = {
  flex: 1,
  minWidth: 0,
};
const LIST = 160;
const DETAILS = 140;
const OUTPUT = 90;

// The layout is yours. The handle only says how wide the pane should be.
export const Basic = () => {
  const [width, setWidth] = useState(LIST);
  const list = { width };

  return (
    <div style={ROW}>
      <div style={list}>Files</div>
      <ResizeHandle
        label="Resize the file list"
        size={width}
        minSize={100}
        maxSize={240}
        onResize={setWidth}
      />
      <div style={REST}>Editor</div>
    </div>
  );
};

// For a pane after the handle, set the side to end.
export const PaneAtTheEnd = () => {
  const [width, setWidth] = useState(DETAILS);
  const details = { width };

  return (
    <div style={ROW}>
      <div style={REST}>Message</div>
      <ResizeHandle
        label="Resize the details"
        side="end"
        size={width}
        minSize={100}
        maxSize={240}
        onResize={setWidth}
      />
      <div style={details}>Details</div>
    </div>
  );
};

// A pane below the handle has a height to set.
export const Vertical = () => {
  const [height, setHeight] = useState(OUTPUT);
  const output = { height };

  return (
    <div style={COLUMN}>
      <div style={REST}>Code</div>
      <ResizeHandle
        label="Resize the output"
        orientation="vertical"
        side="end"
        size={height}
        minSize={60}
        maxSize={160}
        onResize={setHeight}
      />
      <div style={output}>Output</div>
    </div>
  );
};
