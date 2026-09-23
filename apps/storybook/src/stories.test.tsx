import { composeStories } from '@storybook/react-vite';
import axe from 'axe-core';
import {
  describe,
  expect,
  it,
} from 'vitest';

import type { composeStory } from '@storybook/react-vite';
import type { RunOptions } from 'axe-core';

type StoryFile = Parameters<typeof composeStories>[0];
type ComposedStory = ReturnType<typeof composeStory>;

const files = import.meta.glob<StoryFile>('./**/*.stories.tsx', { eager: true });

// The Accessibility addon's own default: `region` does not apply to a component shown alone.
const AXE: RunOptions = { rules: { region: { enabled: false } } };

const isStory = (value: unknown): value is ComposedStory => {
  return typeof value === 'function' && 'run' in value;
};

const storiesOf = (file: StoryFile): [string, ComposedStory][] => {
  return Object.entries(composeStories(file)).flatMap(([name, story]): [string, ComposedStory][] => {
    return isStory(story) ? [[name, story]] : [];
  });
};

describe.each(Object.entries(files))('%s', (_path, file) => {
  it.each(storiesOf(file))('%s has no accessibility violations', async (_name, story) => {
    await story.run();

    const { violations } = await axe.run(document.body, AXE);

    expect(violations.map((violation) => {
      return `${violation.id} (${String(violation.nodes.length)})`;
    })).toEqual([]);
  });
});
