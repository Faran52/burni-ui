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

  beforeEach(async () => {
    document.documentElement.lang = 'en';
    document.title = 'burni-ui';
    await page.viewport(1280, 900);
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

    const links = [...document.querySelectorAll('main .tile a')]
      .map((link) => {
        return link.getAttribute('href');
      });

    const wanted = slugs
      .map((slug) => {
        return linkTo('components', slug);
      });
    const found = await violations();

    expect(links).toEqual(wanted);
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

  it('makes the glass clearer, and straightens it', async () => {
    window.location.hash = linkTo();
    root.render(<App />);
    await settled();
    await userEvent.click(page.getByRole('button', { name: 'Glass' }));

    const panel = (): string => {
      return document.querySelector<HTMLElement>('.burni-popover')?.style.getPropertyValue('--glass-bend') ?? '';
    };

    const clear = (): string => {
      return document.documentElement.style.getPropertyValue('--glass-clear');
    };

    await expect.poll(panel).toContain('url(');

    page.getByRole('slider', { name: 'Clearness' })
      .element()
      .focus();

    await userEvent.keyboard('{End}');
    await expect.poll(clear).toBe('1');
    await userEvent.click(page.getByText('Refraction', { exact: true }));
    await expect.poll(panel).toBe('');
  });

  const open = async (...parts: readonly string[]): Promise<void> => {
    window.location.hash = linkTo(...parts);
    root.render(<App />);
    await settled();
  };

  const titleNow = (): string => {
    return document.querySelector('main h1')?.textContent ?? '';
  };

  it.each(['dark', 'light'] as const)('lists every component and finds one by its words, %s', async (theme) => {
    setTheme(theme);
    await open('components');

    const all = document.querySelectorAll('.tile').length;
    const found = await violations();

    expect(all).toBe(slugs.length);
    expect(found).toEqual([]);

    const field = page.getByRole('textbox', { name: 'Find a component' });
    const status = page.getByRole('status').first();
    const nothing = page.getByText('Nothing matches', { exact: true });
    const clear = page.getByRole('main').getByRole('button', { name: 'Clear' });

    await userEvent.fill(field, 'color picker');
    await expect.element(status).toHaveTextContent('1 component');

    await userEvent.fill(field, 'zzz');
    await expect.element(nothing).toBeVisible();

    await userEvent.click(clear);

    await expect.poll(() => {
      return document.querySelectorAll('.tile').length;
    }).toBe(slugs.length);
  });

  it('starts a new page at its top, named, with the reader on its heading', async () => {
    await open('components', 'button');
    window.scrollTo(0, 600);

    expect(document.activeElement).toBe(document.body);

    window.location.hash = linkTo('components', 'dialog');
    await expect.poll(titleNow).toBe('Dialog');

    const heading = document.querySelector('main h1');

    expect(window.scrollY).toBe(0);
    expect(document.title).toBe('Dialog · burni-ui');
    expect(document.activeElement).toBe(heading);
  });

  it('fades a new page in, and not the first one', async () => {
    await open('components', 'button');

    const nameOfMotion = () => {
      return getComputedStyle(document.querySelector('main') ?? document.body).animationName;
    };

    const first = nameOfMotion();

    expect(first).toBe('none');

    window.location.hash = linkTo('components', 'dialog');
    await expect.poll(nameOfMotion).toBe('arrive');
  });

  it('opens at the heading its address names', async () => {
    await open('components', 'button', 'api');

    const top = document.getElementById('/components/button/api')?.getBoundingClientRect().top ?? 0;

    const title = titleNow();

    expect(title).toBe('Button');
    expect(window.scrollY).toBeGreaterThan(0);
    expect(top).toBeGreaterThan(0);
    expect(top).toBeLessThan(200);
  });

  it('shows the code of an example, and puts it away', async () => {
    await open('components', 'button');

    const code = () => {
      return document.querySelectorAll('.demo pre').length;
    };

    const atFirst = code();

    await userEvent.click(page.getByRole('button', { name: 'Show code' }).first());

    const shown = code();

    await userEvent.click(page.getByRole('button', { name: 'Hide code' }));

    const after = code();

    expect([
      atFirst,
      shown,
      after,
    ]).toEqual([
      0,
      1,
      0,
    ]);
  });

  it.each(slugs)('says when to use %s', async (slug) => {
    await open('components', slug);

    const headings = [...document.querySelectorAll('main h2')]
      .map((heading) => {
        return heading.textContent;
      });

    expect(headings).toEqual([
      'When to use',
      'Examples',
      'API',
    ]);
  });

  it('leads to the component before and the one after, and stops at the ends', async () => {
    const neighbours = () => {
      const links = [...document.querySelectorAll('.neighbours a')]
        .map((link) => {
          return link.getAttribute('href');
        });

      return links;
    };

    await open('components', 'button-group');
    const both = neighbours();

    expect(both).toEqual(['#/components/button', '#/components/icon-button']);

    window.location.hash = linkTo('components', 'button');
    await expect.poll(neighbours).toEqual(['#/components/button-group']);

    window.location.hash = linkTo('components', 'tour');
    await expect.poll(neighbours).toEqual(['#/components/tooltip']);
  });

  it.each([
    ['components', 'No such component'],
    ['guides', 'Guides'],
  ])('answers a wrong address under %s with a way on', async (section, title) => {
    await open(section, 'nothing');

    const ways = document.querySelectorAll('main a').length;
    const shown = titleNow();

    expect(shown).toBe(title);
    expect(ways).toBeGreaterThan(0);
  });

  it('keeps the open page in view in the list, and searches it', async () => {
    await open('components', 'tour');

    const row = document.querySelector('.shell-side [aria-current]');
    const list = document.querySelector('.shell-side .side-list');

    await expect.poll(() => {
      const bottom = row?.getBoundingClientRect().bottom ?? Infinity;

      return bottom <= (list?.getBoundingClientRect().bottom ?? 0);
    }).toBe(true);

    const side = page.getByRole('navigation', { name: 'Documentation' });
    const field = side.getByRole('textbox', { name: 'Search the documentation' });
    const clear = side.getByRole('button', { name: 'Clear' });
    const nothing = side.getByText('Nothing matches.');

    await userEvent.fill(field, 'zzz');
    await expect.element(nothing).toBeVisible();
    await userEvent.click(clear);
    await expect.element(nothing).not.toBeInTheDocument();
  });

  it.each(['dark', 'light'] as const)('keeps its list in a drawer on a phone, %s', async (theme) => {
    setTheme(theme);
    await page.viewport(390, 800);
    await open('components', 'button');

    const menu = page.getByRole('button', { name: 'Menu' });
    const drawer = page.getByRole('dialog');
    const link = drawer.getByRole('link', { name: 'Toggle', exact: true });
    const heading = page.getByRole('heading', { name: 'Toggle', level: 1 });
    const wide = document.documentElement.scrollWidth;

    expect(wide).toBe(390);

    await userEvent.click(menu);
    await expect.element(drawer).toBeVisible();
    await settled();

    const found = await violations();

    expect(found).toEqual([]);

    await userEvent.keyboard('{Escape}');
    await expect.element(menu).toHaveFocus();

    await userEvent.click(menu);
    await userEvent.click(link);
    await expect.poll(titleNow).toBe('Toggle');
    await expect.element(heading).toHaveFocus();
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
