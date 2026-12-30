import { OutputBlock } from '@burni-ui/react';

const TEXT = `building 3 packages
done in 2.1s`;

// The label names the output, and its length stands beside it.
export const Basic = () => {
  return <OutputBlock label="Build output" text={TEXT} />;
};

const LOG = Array.from({ length: 40 }, (_, index) => {
  return `test ${String(index + 1)} passed`;
}).join('\n');

// A long output scrolls inside its own box.
export const Scrolling = () => {
  return (
    <OutputBlock
      label="Test output"
      text={LOG}
      maxHeight="9rem"
    />
  );
};

const lines = (chars: number): string => {
  return `${String(chars)} Zeichen`;
};

// The length is written in your own words.
export const OtherLanguage = () => {
  return (
    <OutputBlock
      label="Ausgabe"
      text={TEXT}
      formatLength={lines}
    />
  );
};
