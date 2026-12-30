import { composeStories } from '@storybook/react-vite';
import { expect, it } from 'vitest';
import { page } from 'vitest/browser';

import * as stories from './Button.stories.tsx';

const { Busy } = composeStories(stories);

it('keeps its label as its accessible name while busy', async () => {
  await Busy.run();

  const savingButtons = page.getByRole('button', { name: 'Saving' }).elements();

  expect(savingButtons).toHaveLength(2);
});
