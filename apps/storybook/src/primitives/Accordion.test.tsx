import { composeStories } from '@storybook/react-vite';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { measure } from '../utils/measureUtils.ts';

import * as stories from './Accordion.stories.tsx';

import type { MeasureReport } from '../utils/measureUtils.ts';

const { Playground } = composeStories(stories);

const SCOPE = '[id$=":content:scope"]';
const SCHEDULE = '[id$=":content:schedule"]';

const between = (report: MeasureReport): number => {
  const full = Math.max(report.from, report.to);

  return report.frames.filter((frame) => {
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
      ms: 900,
    });

    await userEvent.click(page.getByRole('button', { name: /Scope/ }));

    const report = await measurement.done;

    expect(report.to).toBe(0);
    expect(between(report)).toBeGreaterThanOrEqual(5);
    expect(report.maxStep).toBeLessThan(report.from / 3);
    expect(panel(SCOPE).hidden).toBe(true);
  });

  it('opens a closed section from nothing', async () => {
    await Playground.run();

    const measurement = measure({
      target: SCHEDULE,
      ms: 900,
    });

    await userEvent.click(page.getByRole('button', { name: /Schedule/ }));

    const report = await measurement.done;

    expect(report.from).toBe(0);
    expect(report.to).toBeGreaterThan(0);
    expect(between(report)).toBeGreaterThanOrEqual(5);
  });

  it('turns a closing section back from where it is', async () => {
    await Playground.run();

    const measurement = measure({
      target: SCOPE,
      ms: 1200,
    });
    const trigger = page.getByRole('button', { name: /Scope/ });

    await userEvent.click(trigger);
    await wait(120);
    await userEvent.click(trigger);

    const report = await measurement.done;

    expect(report.reversals).toBe(1);
    expect(report.to).toBe(report.from);
    expect(report.maxStep).toBeLessThan(report.from / 3);
  });
});
