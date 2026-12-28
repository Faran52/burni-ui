import { render } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Material } from '@primitives/material/Material.tsx';

import { Icon } from './Icon.tsx';

import type { IconName } from '@linteljs/design';
import type { Direction } from '@primitives/material/Material.tsx';

const drawn = (dir: Direction, name: IconName): string | null | undefined => {
  const { container, unmount } = render(<Material dir={dir}><Icon name={name} /></Material>);
  const className = container.querySelector('svg')?.getAttribute('class');

  unmount();

  return className;
};

describe('Icon', () => {
  it('turns a chevron across the line to follow the reading order', () => {
    expect(drawn('rtl', 'chevronRight')).not.toBe(drawn('ltr', 'chevronRight'));
  });

  it('leaves a glyph with no direction as it is', () => {
    expect(drawn('rtl', 'close')).toBe(drawn('ltr', 'close'));
  });
});
