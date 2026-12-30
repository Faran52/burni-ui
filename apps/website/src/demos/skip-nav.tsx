import { SkipNav, Stack } from '@burni-ui/react';

// Hidden until it has focus. Click in this box and press Tab.
export const Basic = () => {
  return (
    <>
      <SkipNav targetId="skip-target">Skip to the content</SkipNav>
      <p id="skip-target" tabIndex={-1}>The content.</p>
    </>
  );
};

// Point it past anything long, not only the navigation. Click in this box and press Tab.
export const PastList = () => {
  return (
    <>
      <SkipNav targetId="after-list">Skip the list of runs</SkipNav>
      <Stack gap="xs">
        {RUNS
          .map((run) => {
            return <a key={run} href="#/components/skip-nav">{run}</a>;
          })}
      </Stack>
      <p id="after-list" tabIndex={-1}>What comes after the runs.</p>
    </>
  );
};

const RUNS = [
  'Run 4128',
  'Run 4127',
  'Run 4126',
];
