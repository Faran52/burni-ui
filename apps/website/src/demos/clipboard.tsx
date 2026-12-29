import { Clipboard } from '@burni-ui/react';

// It says that it copied, to the eye and to a screen reader.
export const Basic = () => {
  return <Clipboard value="burni-ui" />;
};

// Name what is copied when several sit on one page.
export const Labels = () => {
  return (
    <Clipboard
      value="run_4128"
      copyLabel="Copy run id"
      copiedLabel="Run id copied"
    />
  );
};
