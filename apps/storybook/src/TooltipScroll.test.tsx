import { Tooltip } from '@burni-ui/react';
import { cleanup, render } from '@testing-library/react';
import {
  afterEach,
  expect,
  it,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import type { FC } from 'react';

interface FarProps {
  readonly scroller?: boolean;
}

const box = { height: 200, overflow: 'auto' };
const gap = { height: 3000 };

const Far: FC<FarProps> = ({ scroller = false }) => {
  return (
    <div style={scroller ? box : undefined}>
      <button type="button">Before</button>
      <div style={gap} />
      <Tooltip
        trigger="Delete run"
        content="This cannot be undone."
        openDelay={0}
      />
      <div style={gap} />
    </div>
  );
};

const tip = page.getByRole('tooltip');
const before = page.getByRole('button', { name: 'Before' });
const control = page.getByRole('button', { name: 'Delete run' });

// The browser reports a scroll in the next frame, so two of them let any closing it causes land.
const frames = async () => {
  for (let frame = 0; frame < 2; frame += 1) {
    await new Promise(requestAnimationFrame);
  }
};

const nextScrollEnd = async () => {
  await new Promise((resolve) => {
    document.addEventListener('scrollend', resolve, { capture: true, once: true });
  });
};

const tabToControl = async () => {
  await userEvent.click(before);

  const scrolled = nextScrollEnd();

  await userEvent.tab();
  await scrolled;
  await frames();
};

afterEach(() => {
  cleanup();
  document.documentElement.style.scrollPaddingTop = '';
  document.documentElement.style.scrollBehavior = '';
  window.scrollTo(0, 0);
});

it.each([
  {
    where: 'the page',
    scroller: false,
    behavior: 'auto',
  },
  {
    where: 'the page, smoothly',
    scroller: false,
    behavior: 'smooth',
  },
  {
    where: 'a box',
    scroller: true,
    behavior: 'auto',
  },
])('a Tab that scrolls $where to the control leaves its tooltip open', async ({ scroller, behavior }) => {
  document.documentElement.style.scrollBehavior = behavior;
  render(<Far scroller={scroller} />);
  await tabToControl();

  await expect.element(tip).toBeVisible();
  await expect.element(control).toBeInViewport();
});

it.each([
  { where: 'the page', scroller: false },
  { where: 'a box', scroller: true },
])('a scroll of $where afterwards closes it', async ({ scroller }) => {
  render(<Far scroller={scroller} />);
  await tabToControl();
  await expect.element(tip).toBeVisible();

  await userEvent.wheel(control, { delta: { y: 40 } });

  await expect.element(tip).not.toBeInTheDocument();
});

const header = {
  position: 'sticky',
  top: 0,
  height: 100,
} as const;

it('a focus that brings the control out from under a sticky header leaves its tooltip open', async () => {
  document.documentElement.style.scrollPaddingTop = '100px';

  render(
    <>
      <div style={header}>
        <button type="button">Before</button>
      </div>
      <Far />
    </>,
  );

  await userEvent.tab();

  const button = control.element();

  const topOf = () => {
    const { top } = button.getBoundingClientRect();

    return top;
  };

  button.scrollIntoView();
  window.scrollBy(0, 90);
  await frames();

  const covered = topOf();

  expect(covered).toBeLessThan(100);

  document.documentElement.style.scrollBehavior = 'smooth';

  const scrolled = nextScrollEnd();

  if (button instanceof HTMLElement) {
    button.focus();
  }

  await scrolled;
  await frames();

  const shown = topOf();

  expect(shown).toBeGreaterThanOrEqual(100);
  await expect.element(tip).toBeVisible();
});
