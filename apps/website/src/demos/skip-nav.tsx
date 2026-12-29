import { SkipNav } from '@burni-ui/react';

// Hidden until it has focus. Click in this box and press Tab.
export const Basic = () => {
  return (
    <>
      <SkipNav targetId="skip-target">Skip to the content</SkipNav>
      <p id="skip-target" tabIndex={-1}>The content.</p>
    </>
  );
};
