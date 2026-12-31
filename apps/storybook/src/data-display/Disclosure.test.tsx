import { composeStories } from '@storybook/react-vite';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import {
  measure,
  type Measurement,
  type MeasureReport,
} from '../utils/measureUtils.ts';

import * as stories from './Disclosure.stories.tsx';

interface Watch {
  readonly report: MeasureReport;
  // Frames where the panel had a height and nothing in it.
  readonly hollow: number;
}

const {
  Lazy,
  LazyControlled,
  LazyOpenByDefault,
} = composeStories(stories);

const PANEL = '.burni-disclosure__panel';
const BODY = '.burni-disclosure__body';
const LIMIT_MS = 10_000;
const SETTLE_MS = 900;

const wait = (ms: number): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

const filled = (): boolean => {
  const body = document.querySelector(BODY);

  return body !== null && body.childNodes.length > 0;
};

const press = async (): Promise<void> => {
  await userEvent.click(page.getByRole('button', { name: /What the indexer reads/ }));
};

const start = (): Measurement => {
  return measure({
    target: PANEL,
    ms: LIMIT_MS,
  });
};

// Timed from the last press: under load one can land half a second after the measuring starts.
const watch = async (act: () => Promise<void>): Promise<Watch> => {
  const measurement = start();
  let hollow = 0;
  let frame = 0;

  const look = (): void => {
    const height = document.querySelector(PANEL)?.getBoundingClientRect().height ?? 0;

    if (height > 0 && !filled()) {
      hollow += 1;
    }

    frame = requestAnimationFrame(look);
  };

  frame = requestAnimationFrame(look);

  await act();
  await wait(SETTLE_MS);
  cancelAnimationFrame(frame);
  measurement.stop();

  const report = await measurement.done;
  const watched: Watch = {
    report,
    hollow,
  };

  return watched;
};

const between = ({
  from,
  to,
  frames,
}: MeasureReport): number => {
  const full = Math.max(from, to);

  return frames
    .filter(({ size }) => {
      return size > 0 && size < full;
    }).length;
};

const expectSmooth = ({ report, hollow }: Watch): void => {
  const travel = Math.abs(report.to - report.from);
  const steps = between(report);

  expect(steps).toBeGreaterThanOrEqual(5);
  expect(report.maxStep).toBeLessThan(travel / 3);
  expect(report.reversals).toBe(0);
  expect(hollow).toBe(0);
};

describe('A lazy Disclosure', () => {
  it.each([
    ['on its own', Lazy],
    ['when the app holds it open', LazyControlled],
  ])('opens smoothly the first time, closes with its content still there, and opens again, %s', async (_, story) => {
    await story.run();

    const before = filled();
    const first = await watch(press);
    const opened = filled();
    const close = await watch(press);
    const closed = filled();
    const second = await watch(press);

    expect([
      before,
      opened,
      closed,
    ]).toEqual([
      false,
      true,
      false,
    ]);

    expect(first.report.from).toBe(0);
    expect(close.report.to).toBe(0);
    expect(second.report.to).toBe(first.report.to);

    expectSmooth(first);
    expectSmooth(close);
    expectSmooth(second);
  });

  it('opens smoothly on a page where Tailwind hides whatever is marked hidden', async () => {
    const preflight = document.createElement('style');
    preflight.textContent = '@layer base { [hidden] { display: none !important; } }';
    document.head.append(preflight);

    try {
      await Lazy.run();

      const open = await watch(press);
      const close = await watch(press);

      expect(open.report.from).toBe(0);
      expect(close.report.to).toBe(0);
      expectSmooth(open);
      expectSmooth(close);
    }
    finally {
      preflight.remove();
    }
  });

  it('turns back from where it is while closing, with its content', async () => {
    await LazyOpenByDefault.run();

    const { report, hollow } = await watch(async () => {
      await press();
      await wait(120);
      await press();
    });

    expect(report.reversals).toBe(1);
    expect(report.to).toBe(report.from);
    expect(report.maxStep).toBeLessThan(report.from / 3);
    expect(hollow).toBe(0);
  });

  it('turns back from where it is while opening, and then drops its content', async () => {
    await Lazy.run();

    const { report, hollow } = await watch(async () => {
      await press();
      await wait(120);
      await press();
    });
    const left = filled();
    const tallest = Math.max(...report.frames
      .map(({ size }) => {
        return size;
      }));

    expect(report.reversals).toBe(1);
    expect([report.from, report.to]).toEqual([0, 0]);
    expect(report.maxStep).toBeLessThan(tallest / 2);
    expect(hollow).toBe(0);
    expect(left).toBe(false);
  });

  it('starts open with its content and does not move', async () => {
    await LazyOpenByDefault.run();

    const drawn = filled();
    const report = await measure({
      target: PANEL,
      ms: 400,
    }).done;

    expect(drawn).toBe(true);
    expect(report.startMs).toBeNull();
    expect(report.to).toBeGreaterThan(0);
  });
});
