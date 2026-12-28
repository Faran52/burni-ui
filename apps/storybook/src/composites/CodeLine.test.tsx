import { composeStories } from '@storybook/react-vite';
import { render } from '@testing-library/react';
import { expect, it } from 'vitest';

import * as stories from './CodeLine.stories.tsx';

const { Playground, Wide } = composeStories(stories);

const painted = (): Promise<void> => {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        resolve();
      });
    });
  });
};

const tabIndexOf = (root: ParentNode): string | null | undefined => {
  return root
    .querySelector('pre')
    ?.getAttribute('tabindex');
};

it('takes a place in the tab order only while its text overflows', async () => {
  await Wide.run();

  await expect.poll(() => {
    return tabIndexOf(document);
  }).toBe('0');

  await Playground.run();
  await painted();

  const documentTabIndex = tabIndexOf(document);

  expect(documentTabIndex).toBeNull();
});

it('takes one when its text grows past the edge', async () => {
  const {
    container,
    rerender,
    unmount,
  } = render(<Playground />);

  await painted();

  const containerTabIndex = tabIndexOf(container);

  expect(containerTabIndex).toBeNull();

  rerender(<Playground {...Wide.args} />);

  await expect.poll(() => {
    return tabIndexOf(container);
  }).toBe('0');

  unmount();
});
