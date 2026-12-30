import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { linkTo } from './utils/routeUtils.ts';
import {
  mountSite,
  settled,
  slugs,
  violations,
} from './utils/siteUtils.tsx';

const examples = import.meta.glob('./demos/*.tsx', { eager: true });

describe('component pages', () => {
  const { draw } = mountSite();

  it.each(slugs)('shows %s with its examples and its API', async (slug) => {
    const logged = vi.spyOn(console, 'error');
    const file = examples[`./demos/${slug}.tsx`];

    window.location.hash = linkTo('components', slug);
    draw();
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
