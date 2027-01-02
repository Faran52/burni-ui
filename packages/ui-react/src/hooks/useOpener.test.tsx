import {
  act,
  render,
  screen,
} from '@testing-library/react';
import { expect, it } from 'vitest';

import { type FocusTarget, useOpener } from './useOpener.ts';

import type { FC } from 'react';

interface PageProps {
  readonly open: boolean;
  readonly onFind: (find: FocusTarget) => void;
}

const Page: FC<PageProps> = ({ open, onFind }) => {
  onFind(useOpener(open, 'layer'));

  return (
    <>
      <button type="button">Open</button>
      <button type="button">Menu</button>
      <svg data-testid="chart" />
      <div id="layer"><button type="button">Inside</button></div>
    </>
  );
};

const openPage = () => {
  let find: FocusTarget = () => {
    return null;
  };

  const onFind = (found: FocusTarget) => {
    find = found;
  };

  const { rerender } = render(<Page open={false} onFind={onFind} />);

  act(() => {
    screen
      .getByText('Open')
      .focus();
  });

  rerender(<Page open onFind={onFind} />);

  return () => {
    return find();
  };
};

const focusIn = (target: Element) => {
  act(() => {
    const event = new FocusEvent('focusin', { bubbles: true });

    target.dispatchEvent(event);
  });
};

it('notes what had the focus before the layer opened', () => {
  const opener = openPage();
  const button = screen.getByText('Open');

  const noted = opener();

  expect(noted).toBe(button);
});

it('follows a menu that hands the focus to its button, until the layer has it', () => {
  const opener = openPage();
  const menu = screen.getByText('Menu');
  const button = screen.getByText('Open');
  const inside = screen.getByText('Inside');

  focusIn(menu);

  const handed = opener();

  expect(handed).toBe(menu);

  focusIn(inside);
  focusIn(button);

  const kept = opener();

  expect(kept).toBe(menu);
});

it('keeps its opener when a drawing takes the focus', () => {
  const opener = openPage();
  const chart = screen.getByTestId('chart');
  const button = screen.getByText('Open');

  focusIn(chart);

  const held = opener();

  expect(held).toBe(button);
});
