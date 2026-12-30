import { type Direction, Material } from '@components/layout/material/Material.tsx';
import { render } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Icon } from './Icon.tsx';

import type { IconName } from '@burni-ui/design';

const drawn = (dir: Direction, name: IconName): string | null | undefined => {
  const { container, unmount } = render(<Material dir={dir}><Icon name={name} /></Material>);
  const className = container
    .querySelector('svg')
    ?.getAttribute('class');

  unmount();

  return className;
};

describe('Icon', () => {
  it('turns a chevron across the line to follow the reading order', () => {
    const drawnRows = drawn('rtl', 'chevronRight');

    expect(drawnRows).not.toBe(drawn('ltr', 'chevronRight'));
  });

  it('leaves a glyph with no direction as it is', () => {
    const drawnRows = drawn('rtl', 'close');

    expect(drawnRows).toBe(drawn('ltr', 'close'));
  });
});
