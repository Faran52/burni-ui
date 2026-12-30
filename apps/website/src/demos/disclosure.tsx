import { Disclosure } from '@burni-ui/react';
import { useState } from 'react';

// It starts closed, and the summary opens it.
export const Basic = () => {
  return <Disclosure summary="Show the details">It took 4 minutes on 2 machines.</Disclosure>;
};

// A figure at the end can say whether it is worth opening.
export const WithMeta = () => {
  return (
    <Disclosure
      summary="Failed checks"
      meta="3"
      defaultOpen
    >
      Lint, types and one test.
    </Disclosure>
  );
};

// You keep whether it is open, so the summary can change with it.
export const Controlled = () => {
  const [open, setOpen] = useState(false);
  return (
    <Disclosure
      summary={open ? 'Hide the log' : 'Show the log'}
      open={open}
      onOpenChange={setOpen}
    >
      Three packages built in 2.1 seconds.
    </Disclosure>
  );
};
