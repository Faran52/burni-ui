import {
  act,
  render,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Timer } from './Timer.tsx';

const FRAME = 50;
const SECOND = 1000;
const MINUTE = 60_000;
const HOUR = 3_600_000;

const time = (): string | null => {
  return screen.getByRole('timer').textContent;
};

const said = (): string | null => {
  return screen.getByRole('status').textContent;
};

const pass = async (ms: number): Promise<void> => {
  for (let passed = 0; passed < ms; passed += FRAME) {
    // One at a time: act holds back every render to its end, and a tick counts on from the last.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(FRAME);
    });
  }
};

const press = async (name: string): Promise<void> => {
  const button = screen.getByRole('button', { name });

  await userEvent.click(button);
};

describe('Timer', () => {
  // Only the clock the machine reads: user-event waits on the real setTimeout.
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: [
        'requestAnimationFrame',
        'cancelAnimationFrame',
        'performance',
      ],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts up from nothing, holds while paused and goes on from there', async () => {
    render(<Timer label="Lap" />);

    await pass(2 * SECOND);

    const waiting = time();

    await press('Start');
    await pass(3 * SECOND + 50);

    const running = time();

    await press('Pause');
    await pass(5 * SECOND);

    const paused = time();

    await press('Resume');
    await pass(2 * SECOND + 50);

    const resumed = time();
    const named = screen.queryByRole('timer', { name: 'Lap' });

    expect(waiting).toBe('00:00');
    expect(running).toBe('00:03');
    expect(paused).toBe('00:03');
    expect(resumed).toBe('00:05');
    expect(named).not.toBeNull();
  });

  it('keeps the focus on the button that starts and pauses it', async () => {
    render(<Timer label="Lap" />);

    await press('Start');

    const pause = await screen.findByRole('button', { name: 'Pause' });

    expect(document.activeElement).toBe(pause);
  });

  it('stops at the start when it is reset while running', async () => {
    render(
      <Timer
        label="Tea"
        countdownFrom={MINUTE}
        autoStart
      />,
    );

    await pass(10 * SECOND + 50);

    const running = time();

    await press('Reset');
    await pass(5 * SECOND);

    const after = time();
    const start = screen.queryByRole('button', { name: 'Start' });

    expect(running).toBe('00:50');
    expect(after).toBe('01:00');
    expect(start).not.toBeNull();
  });

  it('says once that a countdown is over, and nothing before', async () => {
    const onComplete = vi.fn();

    render(
      <Timer
        label="Tea"
        countdownFrom={2 * SECOND}
        autoStart
        onComplete={onComplete}
      />,
    );

    await pass(1850);

    const last = time();
    const before = said();
    const early = onComplete.mock.calls.length;

    await pass(400);

    const end = time();
    const after = said();

    await pass(5 * SECOND);

    expect(last).toBe('00:01');
    expect(before).toBe('');
    expect(early).toBe(0);
    expect(end).toBe('00:00');
    expect(after).toBe('Time is up');
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('runs a finished countdown again from the top', async () => {
    render(
      <Timer
        label="Tea"
        countdownFrom={2 * SECOND}
        autoStart
      />,
    );

    await pass(3 * SECOND);
    await press('Start');
    await pass(SECOND + 50);

    const again = time();
    const status = said();

    expect(again).toBe('00:01');
    expect(status).toBe('');
  });

  it('takes a new length without starting by itself', async () => {
    const { rerender } = render(<Timer label="Tea" countdownFrom={MINUTE} />);

    rerender(<Timer label="Tea" countdownFrom={3 * MINUTE} />);

    await pass(5 * SECOND);

    const after = time();

    expect(after).toBe('03:00');
  });

  it.each([
    {
      from: 61 * SECOND,
      text: '01:01',
    },
    {
      from: HOUR + 5 * SECOND,
      text: '1:00:05',
    },
    {
      from: 26 * HOUR,
      text: '26:00:00',
    },
  ])('writes $from ms as $text', ({ from, text }) => {
    render(<Timer label="Tea" countdownFrom={from} />);

    const written = time();

    expect(written).toBe(text);
  });
});
