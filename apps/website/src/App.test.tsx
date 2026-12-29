import axe from 'axe-core';
import { createRoot, type Root } from 'react-dom/client';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { App } from './App.tsx';
import { categories } from './catalog.ts';
import { linkTo } from './utils/routeUtils.ts';

import './site.css';

const examples = import.meta.glob('./demos/*.tsx', { eager: true });

const slugs = categories
  .flatMap((category) => {
    return category.entries;
  })
  .map((entry) => {
    return entry.slug;
  });

const settled = (): Promise<void> => {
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

const violations = async (): Promise<readonly string[]> => {
  const { violations: found } = await axe.run(document);

  return found
    .map((violation) => {
      return `${violation.id}: ${violation.nodes[0]?.html ?? ''}`;
    });
};

describe('website', () => {
  let root: Root;
  let host: HTMLElement;

  beforeEach(() => {
    document.documentElement.lang = 'en';
    document.title = 'burni-ui';
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });

  afterEach(() => {
    root.unmount();
    host.remove();
    vi.restoreAllMocks();
  });

  it('opens on a home page that links to every component', async () => {
    window.location.hash = linkTo();
    root.render(<App />);
    await settled();

    const links = [...document.querySelectorAll('main a')]
      .map((link) => {
        return link.getAttribute('href');
      });

    const wanted = slugs
      .map((slug) => {
        return linkTo('components', slug);
      });
    const found = await violations();

    // The first link is the one under the headline.
    const tiles = links.slice(1);

    expect(tiles).toEqual(wanted);
    expect(found).toEqual([]);
  });

  it.each(slugs)('shows %s with its examples and its API', async (slug) => {
    const logged = vi.spyOn(console, 'error');
    const file = examples[`./demos/${slug}.tsx`];

    window.location.hash = linkTo('components', slug);
    root.render(<App />);
    await settled();

    const count = file === undefined || file === null ? 0 : Object.keys(file).length;

    expect(count).toBeGreaterThan(0);
    const shown = document.querySelectorAll('.demo');
    const tables = document.querySelectorAll('.api');
    const found = await violations();

    expect(shown).toHaveLength(count);
    expect(tables.length).toBeGreaterThan(0);
    expect(logged).not.toHaveBeenCalled();
    expect(found).toEqual([]);
  });
});
