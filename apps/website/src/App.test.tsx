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
import { page, userEvent } from 'vitest/browser';

import { App } from './App.tsx';
import { categories } from './catalog.ts';
import { guides } from './guides.ts';
import { linkTo } from './utils/routeUtils.ts';
import { setTheme } from './utils/themeUtils.ts';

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
    setTheme('dark');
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

  it.each(guides)('shows the $slug guide', async ({ slug, title }) => {
    const logged = vi.spyOn(console, 'error');

    window.location.hash = linkTo('guides', slug);
    root.render(<App />);
    await settled();

    const heading = document.querySelector('h1');
    const found = await violations();

    expect(heading?.textContent).toBe(title);
    expect(logged).not.toHaveBeenCalled();
    expect(found).toEqual([]);
  });

  it('repaints the whole site in the accent that is picked, and only while the guide is open', async () => {
    window.location.hash = linkTo('guides', 'theming');
    root.render(<App />);
    await settled();

    const { documentElement } = document;
    const before = getComputedStyle(documentElement).getPropertyValue('--primary');

    await userEvent.click(page.getByText('Green', { exact: true }));

    await expect.poll(() => {
      return getComputedStyle(documentElement).getPropertyValue('--primary');
    }).toBe('#0a7d5a');

    window.location.hash = linkTo();

    await expect.poll(() => {
      return getComputedStyle(documentElement).getPropertyValue('--primary');
    }).toBe(before);
  });

  it('turns light and back, and remembers it', async () => {
    window.location.hash = linkTo();
    root.render(<App />);
    await settled();

    const paper = () => {
      return getComputedStyle(document.body).backgroundColor;
    };

    const dark = paper();

    await userEvent.click(page.getByText('Light', { exact: true }));
    await expect.poll(paper).not.toBe(dark);

    const kept = localStorage.getItem('burni-ui-theme');

    expect(kept).toBe('light');

    await userEvent.click(page.getByText('Dark', { exact: true }));
    await expect.poll(paper).toBe(dark);

    const back = localStorage.getItem('burni-ui-theme');

    expect(back).toBe('dark');
  });

  it.each(slugs)('can be read by daylight, %s', async (slug) => {
    setTheme('light');
    window.location.hash = linkTo('components', slug);
    root.render(<App />);
    await settled();

    const found = await violations();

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
