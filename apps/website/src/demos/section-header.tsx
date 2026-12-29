import { Button, SectionHeader } from '@burni-ui/react';

export const Basic = () => {
  return <SectionHeader label="Recent runs" count={12} />;
};

export const WithAction = () => {
  return (
    <SectionHeader
      label="Members"
      casing="plain"
      action={<Button size="sm">Invite</Button>}
    />
  );
};
