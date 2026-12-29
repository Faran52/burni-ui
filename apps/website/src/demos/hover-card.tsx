import { HoverCard } from '@burni-ui/react';

// It opens on hover and on focus. Never put the only copy of something in it.
export const Basic = () => {
  return <HoverCard trigger={<a href="#/components/hover-card">Run 4128</a>}>Passed in 4 minutes.</HoverCard>;
};
