import {
  describe,
  expect,
  it,
} from 'vitest';

import { linkTo } from './utils/routeUtils.ts';
import { change } from './utils/settingsUtils.ts';
import {
  mountSite,
  settled,
  slugs,
  violations,
} from './utils/siteUtils.tsx';

describe('website by daylight', () => {
  const { draw } = mountSite();

  it.each(slugs)('can be read by daylight, %s', async (slug) => {
    change({ theme: 'light' });
    window.location.hash = linkTo('components', slug);
    draw();
    await settled();

    const found = await violations();

    expect(found).toEqual([]);
  });
});
