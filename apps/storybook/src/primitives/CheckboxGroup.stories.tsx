import { Checkbox, CheckboxGroup } from '@linteljs/design-react';
import { useState } from 'react';

import type { CheckboxGroupProps, CheckedState } from '@linteljs/design-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { FC } from 'react';

interface ScopesProps {
  readonly group: CheckboxGroupProps;
  readonly withParent?: boolean | undefined;
}

type Story = StoryObj<typeof meta>;

const Scopes: FC<ScopesProps> = ({ group, withParent = false }) => {
  const [every, setEvery] = useState<CheckedState>('indeterminate');
  const [manager, setManager] = useState<CheckedState>(true);
  const [kit, setKit] = useState<CheckedState>(false);

  const projects = (
    <>
      <Checkbox
        checked={manager}
        onCheckedChange={setManager}
        label="ai-manager"
        detail="1,284 turns"
      />
      <Checkbox
        checked={kit}
        onCheckedChange={setKit}
        label="linteljs-ui"
      />
    </>
  );

  if (!withParent) {
    return <CheckboxGroup {...group}>{projects}</CheckboxGroup>;
  }

  return (
    <CheckboxGroup {...group}>
      <Checkbox
        checked={every}
        onCheckedChange={setEvery}
        label="Every project"
      />
      <CheckboxGroup label="Projects" nested>
        {projects}
      </CheckboxGroup>
    </CheckboxGroup>
  );
};

const meta = {
  title: 'Primitives/CheckboxGroup',
  component: CheckboxGroup,
  tags: ['autodocs'],

  args: {
    label: 'Scopes',
    nested: false,
    children: null,
  },

  argTypes: {
    label: {
      control: 'text',
      description: 'Names the set, so a screen reader hears what the boxes have in common.',
    },
    nested: {
      control: 'boolean',
      description: 'Governed by whatever sits above them, and indented to say so.',
    },
    children: { table: { disable: true } },
  },
} satisfies Meta<typeof CheckboxGroup>;

export default meta;

export const Playground: Story = {
  render: (args) => {
    return <Scopes group={args} />;
  },
};

export const Nested: Story = {
  render: (args) => {
    return <Scopes group={args} withParent />;
  },
};

export const Indented: Story = {
  args: { nested: true },
  render: (args) => {
    return <Scopes group={args} />;
  },
};
