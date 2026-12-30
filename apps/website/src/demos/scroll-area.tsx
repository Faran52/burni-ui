import {
  Badge,
  Card,
  ScrollArea,
  Stack,
} from '@burni-ui/react';

const LINES = Array.from({ length: 20 }, (_, index) => {
  return `Line ${String(index + 1)}`;
});

// It scrolls once the content is taller than its maximum height.
export const Basic = () => {
  return (
    <ScrollArea label="Lines" maxHeight="9rem">
      <Stack gap="sm">
        {LINES
          .map((line) => {
            return <span key={line}>{line}</span>;
          })}
      </Stack>
    </ScrollArea>
  );
};

// Without a height of its own it fills the box around it.
export const InsideCard = () => {
  return (
    <Card title="Log">
      <div style={BOX}>
        <ScrollArea label="Log">
          <Stack gap="xs">
            {LINES
              .map((line) => {
                return <code key={line}>{line}</code>;
              })}
          </Stack>
        </ScrollArea>
      </div>
    </Card>
  );
};

const BOX = { height: 120 };

// What is too wide scrolls sideways.
export const Sideways = () => {
  return (
    <ScrollArea label="Badges">
      <div style={WIDE}>
        {LINES
          .map((line) => {
            return <Badge key={line}>{line}</Badge>;
          })}
      </div>
    </ScrollArea>
  );
};

const WIDE = {
  display: 'flex',
  gap: 8,
  width: 'max-content',
  paddingBottom: 12,
};
