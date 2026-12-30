import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { ScrollArea } from './ScrollArea.tsx';

// happy-dom has no layout, so thumb size, travel and overflow are browser facts, not testable ones.
describe('ScrollArea', () => {
  it('keeps the content it was handed', () => {
    render(
      <ScrollArea maxHeight="8rem">
        <p>1,284 turns</p>
      </ScrollArea>,
    );

    const turnsText = screen.getByText('1,284 turns');

    expect(turnsText).not.toBeNull();
  });

  it('draws a bar for each axis, because either may be the one that overflows', () => {
    const { container } = render(
      <ScrollArea>
        <p>1,284 turns</p>
      </ScrollArea>,
    );

    const bars = [...container.querySelectorAll('[data-part="scrollbar"]')]
      .map((bar) => {
        return bar.getAttribute('data-orientation');
      });

    expect(bars).toStrictEqual(['vertical', 'horizontal']);
  });

  it('scrolls the viewport rather than the box around it', () => {
    const { container } = render(
      <ScrollArea>
        <p>1,284 turns</p>
      </ScrollArea>,
    );

    const viewport = container.querySelector('[data-part="viewport"]');

    expect(viewport?.getAttribute('style')).toContain('overflow: auto');
  });
});
