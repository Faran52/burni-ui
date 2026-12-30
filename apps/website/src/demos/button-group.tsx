import {
  Button,
  ButtonGroup,
  IconButton,
} from '@burni-ui/react';

// The label names the group for a screen reader.
export const Basic = () => {
  return (
    <ButtonGroup label="History">
      <Button>Undo</Button>
      <Button>Redo</Button>
    </ButtonGroup>
  );
};

// With a gap the buttons stand apart and still read as one group.
export const Gap = () => {
  return (
    <ButtonGroup label="Zoom" gap="xs">
      <Button size="sm">Out</Button>
      <Button size="sm">Fit</Button>
      <Button size="sm">In</Button>
    </ButtonGroup>
  );
};

// In a column, for a narrow space.
export const Vertical = () => {
  return (
    <ButtonGroup label="Order" orientation="vertical">
      <Button>Move up</Button>
      <Button>Move down</Button>
    </ButtonGroup>
  );
};

// Joined icon buttons make a small toolbar. Each keeps its own name.
export const Toolbar = () => {
  return (
    <ButtonGroup label="Page" gap="none">
      <IconButton label="Previous" variant="subtle">‹</IconButton>
      <IconButton label="Next" variant="subtle">›</IconButton>
    </ButtonGroup>
  );
};
