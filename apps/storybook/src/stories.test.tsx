import { composeStories, type composeStory } from '@storybook/react-vite';
import axe, { type RunOptions } from 'axe-core';
import {
  describe,
  expect,
  it,
} from 'vitest';

type StoryFile = Parameters<typeof composeStories>[0];
type ComposedStory = ReturnType<typeof composeStory>;

const files = import.meta.glob<StoryFile>('./**/*.stories.tsx', { eager: true });

// The Accessibility addon's own default: `region` does not apply to a component shown alone.
const AXE: RunOptions = { rules: { region: { enabled: false } } };

const SETTLE_MS = 5000;

const frame = (): Promise<void> => {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      resolve();
    });
  });
};

const moving = (): boolean => {
  return document.getAnimations()
    .some((animation) => {
      return animation.playState === 'running' && animation.effect?.getComputedTiming().iterations !== Infinity;
    });
};

// Axe reads the page as it is: a row mid-fade, or a scroller not yet measured, reads wrong.
const settle = async (): Promise<void> => {
  const deadline = performance.now() + SETTLE_MS;

  await frame();

  do {
    await frame();
  } while (moving() && performance.now() < deadline);
};

const isStory = (value: unknown): value is ComposedStory => {
  return typeof value === 'function' && 'run' in value;
};

const storiesOf = (file: StoryFile): [string, ComposedStory][] => {
  const composedEntries = Object.entries(composeStories(file));

  return composedEntries
    .flatMap(([name, story]): [string, ComposedStory][] => {
      const named: [string, ComposedStory][] = isStory(story) ? [[name, story]] : [];

      return named;
    });
};

const storyFiles = Object.entries(files);

describe.each(storyFiles)('%s', (_path, file) => {
  const stories = storiesOf(file);

  it.each(stories)('%s has no accessibility violations', async (_name, story) => {
    await story.run();
    await settle();

    const { violations } = await axe.run(document.body, AXE);

    const violationList = violations
      .map((violation) => {
        return `${violation.id} (${String(violation.nodes.length)})`;
      });

    expect(violationList).toEqual([]);
  });
});
