import { Tooltip } from '@burni-ui/react';

// The tooltip describes the button. It does not repeat its name.
export const Basic = () => {
  return <Tooltip trigger="Delete run" content="This cannot be undone." />;
};
