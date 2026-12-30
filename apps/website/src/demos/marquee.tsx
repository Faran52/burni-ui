import {
  Badge,
  Button,
  Marquee,
  Stack,
} from '@burni-ui/react';
import { useState } from 'react';

const NAMES = [
  'Projects',
  'Sessions',
  'Worktrees',
  'Reviews',
  'Budgets',
  'Schedules',
  'Transcripts',
  'Permissions',
];

const TOPICS = NAMES
  .map((name) => {
    const badge = <Badge>{name}</Badge>;

    const item = {
      id: name,
      content: badge,
    };

    return item;
  });

const LINKS = [
  {
    id: 'theming',
    content: <a href="#/guides/theming">Make it yours with one accent</a>,
  },
  {
    id: 'table',
    content: <a href="#/components/table">Tables of thousands of rows</a>,
  },
  {
    id: 'menu',
    content: <a href="#/components/menu">Menus that follow the keyboard</a>,
  },
];

// The items go round without an end.
export const Basic = () => {
  return <Marquee items={TOPICS} label="Topics" />;
};

// It stops under the pointer and for focus inside it. For reduced motion it stands still, all in view.
export const Links = () => {
  return (
    <Marquee
      items={LINKS}
      label="News"
      spacing="3rem"
    />
  );
};

// It can move the other way, and slower or faster.
export const Direction = () => {
  return (
    <Marquee
      items={TOPICS}
      label="Topics, the other way"
      side="end"
      speed={25}
    />
  );
};

// A touch screen has no pointer to rest on it, so give a long one a button that stops it.
export const Paused = () => {
  const [paused, setPaused] = useState(false);

  return (
    <Stack gap="md" align="stretch">
      <Marquee
        items={TOPICS}
        label="Topics you can stop"
        paused={paused}
      />
      <Button
        onClick={() => {
          setPaused(!paused);
        }}
      >
        {paused ? 'Play' : 'Pause'}
      </Button>
    </Stack>
  );
};
