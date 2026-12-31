import { useTooltip } from '@burni-ui/react';
import {
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { createStage } from '../utils/lookUtils.ts';

import type { FC } from 'react';

const ROW = {
  display: 'flex',
  gap: 160,
  padding: 80,
};

const Week: FC = () => {
  const { controlFor, surface } = useTooltip({
    content: (day) => {
      return `Runs on ${day}`;
    },
    openDelay: 0,
  });

  return (
    <div style={ROW}>
      <span {...controlFor('Monday')}>Mon</span>
      <span {...controlFor('Tuesday')}>Tue</span>
      {surface}
    </div>
  );
};

const DAYS = ['Monday', 'Tuesday'];

const stage = createStage();

it('moves to stand over the element the pointer goes to', async () => {
  await stage.draw(<Week />);

  for (const day of DAYS) {
    const target = page.getByText(day.slice(0, 3), { exact: true });

    await userEvent.hover(target);

    await vi.waitFor(() => {
      const tip = page.getByRole('tooltip').element();
      const over = target
        .element()
        .getBoundingClientRect();
      const box = tip.getBoundingClientRect();
      const away = Math.abs(box.left + box.width / 2 - (over.left + over.width / 2));

      expect(tip.textContent).toBe(`Runs on ${day}`);
      expect(away).toBeLessThan(2);
      expect(box.bottom).toBeLessThanOrEqual(over.top);
    });
  }
});
