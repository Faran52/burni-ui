import { Prose, proseElements } from '@burni-ui/react';

const {
  a: Link,
  blockquote: Quote,
  code: Code,
  h3: Heading,
  input: Check,
  li: Item,
  p: Text,
  pre: Pre,
  ul: List,
} = proseElements;

// With a parser: <ReactMarkdown components={proseElements}>. These are the same elements, by hand.
export const Basic = () => {
  return (
    <Prose>
      <Heading>Session loading</Heading>
      <Text>
        Sessions load through
        {' '}
        <Code>parseSession</Code>
        . See the
        {' '}
        <Link href="#/prose">notes</Link>
        .
      </Text>
      <List>
        <Item>A broken file shows an error.</Item>
        <Item>The newest is at the top.</Item>
      </List>
      <Quote>An older session still opens.</Quote>
    </Prose>
  );
};

// A fence becomes a CodeBlock, and a task list keeps its boxes.
export const CodeAndTasks = () => {
  return (
    <Prose>
      <Pre><code className="language-ts">const session = parseSession(file);</code></Pre>
      <List>
        <Item className="task-list-item">
          <Check checked />
          Write the parser
        </Item>
        <Item className="task-list-item">
          <Check checked={false} />
          Remove the old one
        </Item>
      </List>
    </Prose>
  );
};
