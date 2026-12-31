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

import * as stories from './Accordion.stories.tsx';

const { Playground } = composeStories(stories);

const SCOPE = '[id$=":content:scope"]';
const SCHEDULE = '[id$=":content:schedule"]';
const LIMIT_MS = 10_000;
const SETTLE_MS = 900;

const between = (report: MeasureReport): number => {
  const full = Math.max(report.from, report.to);

  return report.frames
    .filter((frame) => {
      return frame.size > 0 && frame.size < full;
    }).length;
};

const panel = (selector: string): HTMLElement => {
  const element = document.querySelector<HTMLElement>(selector);

  if (element === null) {
    throw new Error(`No panel matches ${selector}.`);
  }

  return element;
};

const wait = (ms: number): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

// Timed from the last click: under load a click can land half a second after the measuring starts.
const settled = async (measurement: Measurement): Promise<MeasureReport> => {
  await wait(SETTLE_MS);
  measurement.stop();

  return measurement.done;
};

describe('Accordion motion', () => {
  it('does not animate a section that starts open', async () => {
    await Playground.run();

    const report = await measure({
      target: SCOPE,
      ms: 400,
    }).done;

    expect(report.startMs).toBeNull();
  });

  it('closes a section through the frames between, then hides it', async () => {
    await Playground.run();

    const measurement = measure({
      target: SCOPE,
      ms: LIMIT_MS,
    });

    await userEvent.click(page.getByRole('button', { name: /Scope/ }));

    const report = await settled(measurement);

    expect(report.to).toBe(0);

    const framesBetween = between(report);

    expect(framesBetween).toBeGreaterThanOrEqual(5);
    expect(report.maxStep).toBeLessThan(report.from / 3);
    const away = panel(SCOPE).getAttribute('aria-hidden');
    expect(away).toBe('true');
  });

  it('opens a closed section from nothing', async () => {
    await Playground.run();

    const measurement = measure({
      target: SCHEDULE,
      ms: LIMIT_MS,
    });

    await userEvent.click(page.getByRole('button', { name: /Schedule/ }));

    const report = await settled(measurement);

    expect(report.from).toBe(0);
    expect(report.to).toBeGreaterThan(0);

    const framesBetween = between(report);

    expect(framesBetween).toBeGreaterThanOrEqual(5);
  });

  it('turns a closing section back from where it is', async () => {
    await Playground.run();

    const measurement = measure({
      target: SCOPE,
      ms: LIMIT_MS,
    });
    const trigger = page.getByRole('button', { name: /Scope/ });

    await userEvent.click(trigger);
    await wait(120);
    await userEvent.click(trigger);

    const report = await settled(measurement);

    expect(report.reversals).toBe(1);
    expect(report.to).toBe(report.from);
    expect(report.maxStep).toBeLessThan(report.from / 3);
  });
});
