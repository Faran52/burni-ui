import { Button, Card } from '@burni-ui/react';
import { useState } from 'react';

// A small title and what belongs under it.
export const Basic = () => {
  return <Card title="Storage">You have used 12 of 50 GB.</Card>;
};

// The action sits at the end of the title.
export const WithAction = () => {
  return (
    <Card title="Storage" action={<Button size="sm">Upgrade</Button>}>
      You have used 12 of 50 GB.
    </Card>
  );
};

// A card with a link or a click is one large control.
export const Clickable = () => {
  return <Card title="Stack" href="#/components/stack">Lines things up with even gaps.</Card>;
};

// A click instead of a link, for something that happens on this page.
export const WithClick = () => {
  const [opened, setOpened] = useState(0);

  const open = () => {
    setOpened(opened + 1);
  };

  return <Card title="Run 4128" onClick={open}>{`Opened ${String(opened)} times.`}</Card>;
};

// A disabled card does not follow its link.
export const Disabled = () => {
  return (
    <Card
      title="Archive"
      href="#/components/card"
      disabled
    >
      Nothing has been archived yet.
    </Card>
  );
};
