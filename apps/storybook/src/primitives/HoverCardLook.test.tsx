import {
  HoverCard,
  Material,
  type MaterialProps,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  createStage,
  one,
} from '../utils/lookUtils.ts';

const stage = createStage();

const CARD = '.burni-hover-card';

const open = async (text: string, tier: MaterialProps['tier'] = 'chrome'): Promise<void> => {
  await stage.draw(
    <Material tier={tier}>
      <HoverCard
        openDelay={0}
        closeDelay={0}
        trigger={<button type="button">Ada</button>}
      >
        {text}
      </HoverCard>
    </Material>,
  );

  await userEvent.tab();

  await expect.poll(() => {
    return one(CARD).checkVisibility();
  }).toBe(true);
};

describe('HoverCard', () => {
  it('hangs under what opened it, and leaves on Escape without taking the focus', async () => {
    await open('First programmer');

    await expect.poll(() => {
      return one(CARD).getBoundingClientRect().top;
    }).toBeGreaterThan(one('button').getBoundingClientRect().bottom);

    await userEvent.keyboard('{Escape}');

    await expect.poll(() => {
      return one(CARD).checkVisibility();
    }).toBe(false);

    expect(document.activeElement).toBe(one('button'));
  });

  it('breaks a word too long for it', async () => {
    await open('w'.repeat(200));

    const card = one(CARD);

    expect(card.scrollWidth).toBe(card.clientWidth);
    expect(card.offsetWidth).toBeLessThanOrEqual(320);
  });

  it('opens from plain text by keyboard, and rings it', async () => {
    await stage.draw(
      <HoverCard
        openDelay={0}
        closeDelay={0}
        trigger={<strong>Ada</strong>}
      >
        First programmer
      </HoverCard>,
    );

    const trigger = one('.burni-hover-card__trigger');

    expect(getComputedStyle(trigger).outlineStyle).toBe('none');

    await expect.poll(() => {
      return trigger.tabIndex;
    }).toBe(0);

    await userEvent.tab();

    await expect.poll(() => {
      return one(CARD).checkVisibility();
    }).toBe(true);

    expect(document.activeElement).toBe(trigger);
    expect(getComputedStyle(trigger).outlineStyle).toBe('solid');
  });
});
