import { PaneDivider } from '@burni-ui/react';

const PANES = [
  {
    id: 'files',
    content: 'Files',
    minSize: 20,
  },
  {
    id: 'editor',
    content: 'Editor',
    minSize: 40,
  },
];

const FRAME = { height: '11rem' };
const FILES = 30;
const EDITOR = 70;
const SIZE = [FILES, EDITOR];

// Drag the divider, or focus it and use the arrow keys.
export const Basic = () => {
  return (
    <div style={FRAME}>
      <PaneDivider
        label="Resize the file list"
        panes={PANES}
        defaultSize={SIZE}
      />
    </div>
  );
};
