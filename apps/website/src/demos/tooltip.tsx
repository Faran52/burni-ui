import {
  Stack,
  Tooltip,
  useTooltip,
} from '@burni-ui/react';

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

// `useTooltip` puts one on any element: spread `control` on it and draw `surface` beside it.
export const AnyElement = () => {
  const { control, surface } = useTooltip({ content: '/Users/ada/projects/engine' });

  return (
    <>
      <code {...control}>engine</code>
      {surface}
    </>
  );
};

const WEEK: Readonly<Record<string, string>> = {
  Mon: '12 runs',
  Tue: '3 runs',
  Wed: '8 runs',
};

// One tooltip can serve many elements. It moves to the one it shows for, and says what belongs to it.
export const Shared = () => {
  const { controlFor, surface } = useTooltip({
    content: (day) => {
      return WEEK[day];
    },
  });

  return (
    <Stack direction="row" gap="md">
      {Object.keys(WEEK)
        .map((day) => {
          return <span key={day} {...controlFor(day)}>{day}</span>;
        })}
      {surface}
    </Stack>
  );
};
