import { Button, ButtonGroup } from '@burni-ui/react';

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

export const Vertical = () => {
  return (
    <ButtonGroup label="Order" orientation="vertical">
      <Button>Move up</Button>
      <Button>Move down</Button>
    </ButtonGroup>
  );
};
