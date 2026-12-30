import { PaneDivider } from '@burni-ui/react';

const PANES = [{
  id: 'files',
  content: 'Files',
  minSize: 20,
}, {
  id: 'editor',
  content: 'Editor',
  minSize: 40,
}];
const STACKED = [{
  id: 'code',
  content: 'Code',
  minSize: 30,
}, {
  id: 'output',
  content: 'Output',
  minSize: 20,
}];
const THREE = [
  {
    id: 'list',
    content: 'List',
    minSize: 15,
  },
  {
    id: 'message',
    content: 'Message',
    minSize: 30,
  },
  {
    id: 'details',
    content: 'Details',
    minSize: 15,
  },
];
const FOLDING = [{
  id: 'outline',
  content: 'Outline',
  minSize: 20,
  collapsible: true,
  collapsedSize: 0,
}, {
  id: 'page',
  content: 'Page',
  minSize: 40,
}];
const FRAME = { height: '11rem' };
const FILES = 30;
const EDITOR = 70;
const QUARTER = 25;
const HALF = 50;

// Drag the divider, or focus it and use the arrow keys.
export const Basic = () => {
  const size = [FILES, EDITOR];

  return (
    <div style={FRAME}>
      <PaneDivider
        label="Resize the file list"
        panes={PANES}
        defaultSize={size}
      />
    </div>
  );
};

// Panes can stand on top of each other.
export const Vertical = () => {
  return (
    <div style={FRAME}>
      <PaneDivider
        label="Resize the output"
        orientation="vertical"
        panes={STACKED}
      />
    </div>
  );
};

// Every pair of panes gets a divider of its own, and its limits are percentages.
export const ThreePanes = () => {
  const size = [
    QUARTER,
    HALF,
    QUARTER,
  ];

  return (
    <div style={FRAME}>
      <PaneDivider
        label="Resize the panes"
        panes={THREE}
        defaultSize={size}
      />
    </div>
  );
};

// A collapsible pane folds away when it is dragged past its smallest size.
export const Collapsible = () => {
  const size = [FILES, EDITOR];

  return (
    <div style={FRAME}>
      <PaneDivider
        label="Resize the outline"
        panes={FOLDING}
        defaultSize={size}
      />
    </div>
  );
};

// The sizes stay as they are.
export const Disabled = () => {
  const size = [FILES, EDITOR];

  return (
    <div style={FRAME}>
      <PaneDivider
        label="Fixed panes"
        panes={PANES}
        defaultSize={size}
        disabled
      />
    </div>
  );
};
