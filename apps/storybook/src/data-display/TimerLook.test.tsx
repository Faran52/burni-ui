import { Timer } from '@burni-ui/react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { holdHalfway } from '../utils/holdUtils.ts';
import {
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const GRID = { display: 'grid' };

const ROOT = '.burni-timer';
const TIME = '.burni-timer__time';
const ACTION = '.burni-timer .burni-button';

const press = async (name: string): Promise<void> => {
  const button = page.getByRole('button', { name });

  await userEvent.click(button);
};

const actionLabel = (): string | null => {
  return one(ACTION).textContent;
};

const ringOf = (): string => {
  const button = one(ACTION);

  return getComputedStyle(button).outlineStyle;
};

const written = (): string | null => {
  return one(TIME).textContent;
};

const widthOf = (selector: string): number => {
  return one(selector).getBoundingClientRect().width;
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Timer', () => {
  it('runs a short countdown out, and holds its width all the way', async () => {
    await stage.draw(<Timer label="Tea" countdownFrom={300} />);

    const before = widthOf(ROOT);
    const start = written();

    await press('Start');

    await expect.poll(() => {
      return one('.burni-timer__status').textContent;
    }).toBe('Time is up');

    const after = widthOf(ROOT);
    const end = written();

    expect(start).toBe('00:01');
    expect(end).toBe('00:00');
    expect(after).toBe(before);
  });

  it('holds the button still from Start to Pause to Resume', async () => {
    await stage.draw(<Timer label="Lap" />);

    const start = widthOf(ACTION);

    await press('Start');
    await expect.poll(actionLabel).toBe('Pause');

    const pause = widthOf(ACTION);

    await press('Pause');
    await expect.poll(actionLabel).toBe('Resume');

    const resume = widthOf(ACTION);

    expect(pause).toBe(start);
    expect(resume).toBe(start);
  });

  it('fades the next word in on a button that stays', async () => {
    const held = holdHalfway();

    await stage.draw(<Timer label="Lap" />);

    const atFirst = held.length;

    await press('Start');
    await expect.poll(actionLabel).toBe('Pause');

    const [word] = styles('.burni-timer__word', 'opacity');
    const [button] = styles(ACTION, 'opacity');
    const share = Number(word);

    expect(atFirst).toBe(0);
    expect(share).toBeLessThan(1);
    expect(button).toBe('1');
  });

  it('is no wider than what it holds', async () => {
    await stage.draw(<div style={GRID}><Timer label="Lap" /></div>);

    const width = widthOf(ROOT);

    expect(width).toBeLessThan(300);
  });

  it('rings the button for the keyboard', async () => {
    await stage.draw(<Timer label="Lap" />);

    const before = ringOf();

    await userEvent.tab();

    const after = ringOf();

    expect(before).toBe('none');
    expect(after).toBe('solid');
  });
});
