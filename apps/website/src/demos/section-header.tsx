import { Button, SectionHeader } from '@burni-ui/react';

// A name and how many there are.
export const Basic = () => {
  return <SectionHeader label="Recent runs" count={12} />;
};

// Plain casing, with the action at the end.
export const WithAction = () => {
  return (
    <SectionHeader
      label="Members"
      casing="plain"
      action={<Button size="sm">Invite</Button>}
    />
  );
};

// An icon, a count and an action, each only when it helps.
export const Everything = () => {
  return (
    <SectionHeader
      label="Failed runs"
      icon={<span aria-hidden="true">✕</span>}
      count={3}
      action={<Button size="sm" variant="ghost">Clear</Button>}
    />
  );
};
