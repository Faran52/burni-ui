import { Stack, Tooltip } from '@burni-ui/react';

// The tooltip describes the button. It does not repeat its name.
export const Basic = () => {
  return <Tooltip trigger="Delete run" content="This cannot be undone." />;
};

// It turns to the other side when there is no room.
export const Placement = () => {
  return (
    <Stack
      direction="row"
      gap="sm"
      wrap
    >
      {SIDES
        .map((side) => {
          return (
            <Tooltip
              key={side}
              trigger={side}
              variant="subtle"
              placement={side}
              content={`On the ${side}`}
            />
          );
        })}
    </Stack>
  );
};

const SIDES = [
  'top',
  'right',
  'bottom',
  'left',
] as const;

// Interactive keeps it open while the pointer is over it, so a link inside can be reached.
export const Interactive = () => {
  return (
    <Tooltip
      trigger="Quota"
      variant="subtle"
      interactive
      content={(
        <>
          Resets on Monday.
          {' '}
          <a href="#/components/tooltip">See the limits</a>
        </>
      )}
    />
  );
};
