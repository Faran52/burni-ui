import { Disclosure } from '@burni-ui/react';

export const Basic = () => {
  return <Disclosure summary="Show the details">It took 4 minutes on 2 machines.</Disclosure>;
};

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
