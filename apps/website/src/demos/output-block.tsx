import { OutputBlock } from '@burni-ui/react';

const TEXT = `building 3 packages
done in 2.1s`;

export const Basic = () => {
  return <OutputBlock label="Build output" text={TEXT} />;
};
