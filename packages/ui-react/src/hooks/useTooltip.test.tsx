import {
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { useTooltip } from './useTooltip.tsx';

import type { FC } from 'react';

const Path: FC = () => {
  const { control, surface } = useTooltip({
    content: '/Users/ada/projects/engine',
    openDelay: 0,
  });

  return (
    <>
      <span {...control}>engine</span>
      {surface}
    </>
  );
};

it('hangs on an element that is not a button', async () => {
  const user = userEvent.setup();

  render(<Path />);

  await user.hover(screen.getByText('engine'));

  const tip = await screen.findByRole('tooltip');

  expect(tip.textContent).toBe('/Users/ada/projects/engine');
});

const DAYS: Readonly<Record<string, string>> = {
  monday: '12 runs',
  tuesday: '3 runs',
};

const Week: FC = () => {
  const { controlFor, surface } = useTooltip({
    content: (day) => {
      return DAYS[day];
    },
    openDelay: 0,
  });

  return (
    <>
      <span {...controlFor('monday')}>Mon</span>
      <span {...controlFor('tuesday')}>Tue</span>
      {surface}
    </>
  );
};

it('serves many elements, and says what belongs to the one it shows for', async () => {
  const user = userEvent.setup();

  render(<Week />);

  await user.hover(screen.getByText('Mon'));

  const tip = await screen.findByRole('tooltip');

  expect(tip.textContent).toBe('12 runs');

  await user.hover(screen.getByText('Tue'));

  await waitFor(() => {
    expect(tip.textContent).toBe('3 runs');
  });
});
