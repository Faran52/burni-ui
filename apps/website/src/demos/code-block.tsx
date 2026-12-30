import { CodeBlock } from '@burni-ui/react';

const CODE = `const total = 1;
const total = items.length;
console.log(total);`;

const REMOVED = [1];
const ADDED = [2];

// With a language it is coloured, and the lines can be numbered.
export const Basic = () => {
  return (
    <CodeBlock
      language="ts"
      code={CODE}
      lineNumbers
    />
  );
};

// Mark lines as added, removed or worth a look.
export const Marked = () => {
  return (
    <CodeBlock
      language="ts"
      code={CODE}
      lineNumbers
      removedLines={REMOVED}
      addedLines={ADDED}
    />
  );
};

const LONG = Array.from({ length: 30 }, (_, index) => {
  return `step ${String(index + 1)}`;
}).join('\n');

// A long one can scroll in a window of its own.
export const Scrolling = () => {
  return <CodeBlock code={LONG} maxHeight="10rem" />;
};
