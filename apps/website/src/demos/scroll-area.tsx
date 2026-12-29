import { ScrollArea, Stack } from '@burni-ui/react';

const LINES = Array.from({ length: 20 }, (_, index) => {
  return `Line ${String(index + 1)}`;
});

export const Basic = () => {
  return (
    <ScrollArea maxHeight="9rem">
      <Stack gap="sm">
        {LINES
          .map((line) => {
            return <span key={line}>{line}</span>;
          })}
      </Stack>
    </ScrollArea>
  );
};
