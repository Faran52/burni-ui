import { Button, Card } from '@burni-ui/react';

export const Basic = () => {
  return <Card title="Storage">You have used 12 of 50 GB.</Card>;
};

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
