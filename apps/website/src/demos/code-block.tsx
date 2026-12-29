import { CodeBlock } from '@burni-ui/react';

const CODE = `const total = 1;
const total = items.length;
console.log(total);`;

const REMOVED = [1];
const ADDED = [2];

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
