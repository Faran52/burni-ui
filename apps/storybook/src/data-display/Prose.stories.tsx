import {
  Prose,
  proseElements,
  ToastProvider,
} from '@burni-ui/react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const {
  a: Link,
  blockquote: Quote,
  code: Code,
  del: Gone,
  h1: First,
  h2: Second,
  h3: Third,
  h4: Fourth,
  hr: Rule,
  input: Check,
  kbd: Key,
  li: Item,
  ol: Numbers,
  p: Text,
  pre: Pre,
  section: Notes,
  strong: Strong,
  table: Table,
  td: Cell,
  th: Head,
  ul: Bullets,
} = proseElements;

const SAMPLE = `const session = await loadSession(id);

// Nothing to show yet.
if (session.turns.length === 0) {
  return null;
}
`;

const VERSIONS = (
  <Table>
    <thead>
      <tr>
        <Head>Version</Head>
        <Head>Opens</Head>
        <Head>Converts</Head>
      </tr>
    </thead>
    <tbody>
      <tr>
        <Cell>1.4</Cell>
        <Cell>Yes</Cell>
        <Cell>Not needed</Cell>
      </tr>
      <tr>
        <Cell>1.0</Cell>
        <Cell>No</Cell>
        <Cell>By hand</Cell>
      </tr>
    </tbody>
  </Table>
);

const TASKS = (
  <Bullets className="contains-task-list">
    <Item className="task-list-item">
      <Check checked />
      Write the parser
    </Item>
    <Item className="task-list-item">
      <Check checked={false} />
      Remove the old one
    </Item>
  </Bullets>
);

const ARTICLE = (
  <>
    <First>Session loading</First>
    <Text>
      Sessions now load through
      {' '}
      <Code>parseSession</Code>
      , which checks the file before it is drawn. See the
      {' '}
      <Link href="#notes">migration notes</Link>
      {' '}
      for what
      {' '}
      <Strong>changed</Strong>
      {' '}
      and what
      {' '}
      <em>stayed</em>
      .
    </Text>
    <Second>What changed</Second>
    <Bullets>
      <Item>A broken file shows an error, not an empty page.</Item>
      <Item>
        The list is sorted newest first.
        <Bullets>
          <Item>Pinned sessions stay on top.</Item>
        </Bullets>
      </Item>
      <Item><Gone>Old files are converted on start.</Gone></Item>
    </Bullets>
    <Third>Steps</Third>
    <Numbers>
      <Item>Read the file.</Item>
      <Item>Check its version.</Item>
      <Item>Draw the turns.</Item>
    </Numbers>
    <Quote>
      <Text>A session written by an older version still opens.</Text>
      <Text>It is converted when you save it.</Text>
    </Quote>
    <Pre><code className="language-ts">{SAMPLE}</code></Pre>
    {VERSIONS}
    <Fourth>Shortcuts</Fourth>
    <Text>
      Press
      {' '}
      <Key>Cmd</Key>
      {' '}
      <Key>R</Key>
      {' '}
      to reload the list.
    </Text>
    <Rule />
    {TASKS}
    <Notes className="footnotes">
      <Second className="sr-only">Footnotes</Second>
      <Numbers>
        <Item id="notes"><Text>Only the format of the file changed.</Text></Item>
      </Numbers>
    </Notes>
  </>
);

const meta = {
  title: 'Data display/Prose',
  component: Prose,
  tags: ['autodocs'],
  decorators: [
    (Story) => {
      return <ToastProvider><Story /></ToastProvider>;
    },
  ],

  args: { children: ARTICLE },

  argTypes: {
    children: {
      control: false,
      description: 'What a Markdown parser drew, given `proseElements` as its `components`.',
    },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof Prose>;

export default meta;

export const Playground: Story = {};

export const Tasks: Story = {
  args: { children: TASKS },
};

export const WithTable: Story = {
  args: { children: VERSIONS },
};
