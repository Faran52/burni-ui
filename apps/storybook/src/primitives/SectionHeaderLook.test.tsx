import { SectionHeader, type SectionHeaderProps } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const ROOT = '.burni-section-header';

const draw = async (props: Partial<SectionHeaderProps> = {}): Promise<void> => {
  await stage.draw(<SectionHeader label="Projects" {...props} />);
};

// Where the letters stand: an empty inline block sits on their line.
const baselineOf = (selector: string): number => {
  const foot = document.createElement('span');

  foot.style.display = 'inline-block';
  one(selector).append(foot);

  const { bottom } = foot.getBoundingClientRect();

  foot.remove();

  return bottom;
};

const letters = (selector: string): string[] => {
  const properties = [
    'text-transform',
    'letter-spacing',
    'font-weight',
  ];

  return properties
    .flatMap((property) => {
      return styles(selector, property);
    });
};

describe('SectionHeader', () => {
  it('is small spaced capitals over a section, and plain words over a sidebar', async () => {
    await draw();

    const [capitals, spacing] = letters(ROOT);
    const [muted] = styles(ROOT, 'color');

    stage.host().style.fontSize = '30px';
    stage.host().style.color = 'rgb(255, 0, 0)';
    await draw({ casing: 'plain' });

    const plain = letters(ROOT);
    const [clear] = styles(ROOT, 'color');
    const { casing } = one(ROOT).dataset;
    const [size] = styles(ROOT, 'font-size');

    expect(capitals).toBe('uppercase');
    expect(spacing).not.toBe('normal');

    expect(plain).toEqual([
      'none',
      'normal',
      '600',
    ]);

    expect(clear).not.toBe(muted);
    expect(casing).toBe('plain');
    expect(size).not.toBe('30px');
    expect(clear).not.toBe('rgb(255, 0, 0)');
  });

  it.each(['eyebrow', 'plain'] as const)('stands its count on the line of its %s label', async (casing) => {
    await draw({
      casing,
      count: 1204,
      action: 'New',
    });

    const label = baselineOf('.burni-section-header__label');
    const count = baselineOf('.burni-section-header__count');
    const [spacing] = styles('.burni-section-header__count', 'letter-spacing');

    expect(count).toBeCloseTo(label, 1);
    expect(spacing).toBe('normal');
  });

  it('leaves the action at the far end in its own letters', async () => {
    await draw({ action: 'New project' });

    const action = letters('.burni-section-header__action');
    const { right } = one('.burni-section-header__action').getBoundingClientRect();
    const { right: edge } = one(ROOT).getBoundingClientRect();

    expect(action).toEqual([
      'none',
      'normal',
      '400',
    ]);

    expect(edge - right).toBe(12);
  });

  it('draws a mark, a count and an action only when it has them, in that order', async () => {
    await draw({ className: 'mine' });

    const bare = one(ROOT).textContent;
    const parts = one(ROOT).children;
    const { length: alone } = parts;
    const mine = all('.mine');

    await draw({
      icon: <i>*</i>,
      count: 0,
      action: 'New',
    });

    const full = one(ROOT).textContent;
    const [label] = styles(ROOT, 'color');
    const [mark] = styles('.burni-section-header__mark', 'color');
    const [figures] = styles('.burni-section-header__count', 'font-variant-numeric');
    const quiet = one('.burni-section-header__mark').getAttribute('aria-hidden');

    expect([bare, full]).toEqual(['Projects', '*Projects0New']);
    expect(alone).toBe(1);
    expect(mine).toHaveLength(1);
    expect(quiet).toBe('true');
    expect(mark).not.toBe(label);
    expect(figures).toBe('tabular-nums');
  });
});
