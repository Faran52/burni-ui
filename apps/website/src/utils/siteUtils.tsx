import axe from 'axe-core';
import { createRoot, type Root } from 'react-dom/client';
import {
  afterEach,
  beforeEach,
  expect,
  vi,
} from 'vitest';
import { page } from 'vitest/browser';

import { App } from '../App.tsx';
import { categories } from '../catalog.ts';

import { change, DEFAULTS } from './settingsUtils.ts';

import '../site.css';

interface Site {
  readonly draw: () => void;
}

const WIDE = {
  width: 1280,
  height: 900,
};

export const slugs = categories
  .flatMap((category) => {
    return category.entries;
  })
  .map((entry) => {
    return entry.slug;
  });

export const settled = (): Promise<void> => {
  return vi.waitFor(() => {
    const moving = document.getAnimations()
      .filter((animation) => {
        return animation.playState === 'running' && animation.effect?.getComputedTiming().iterations !== Infinity;
      });
    const heading = document.querySelector('h1');

    expect(heading).not.toBeNull();
    expect(moving).toHaveLength(0);
  }, { timeout: 5000 });
};

export const violations = async (): Promise<readonly string[]> => {
  const { violations: found } = await axe.run(document);

  return found
    .map((violation) => {
      return `${violation.id}: ${violation.nodes[0]?.html ?? ''}`;
    });
};

// The whole site on a page of its own, put up for each test of a file and taken down after it.
export const mountSite = (): Site => {
  let root: Root;
  let host: HTMLElement;

  beforeEach(async () => {
    document.documentElement.lang = 'en';
    document.title = 'burni-ui';
    await page.viewport(WIDE.width, WIDE.height);
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });

  afterEach(() => {
    root.unmount();
    host.remove();
    vi.restoreAllMocks();
    change(DEFAULTS);
  });

  const site = {
    draw: () => {
      root.render(<App />);
    },
  };

  return site;
};
