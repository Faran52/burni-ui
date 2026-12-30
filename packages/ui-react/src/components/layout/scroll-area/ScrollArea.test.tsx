import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { ScrollArea } from './ScrollArea.tsx';

const LIST = { role: 'listbox' };

// happy-dom has no layout, so thumb size, travel and overflow are browser facts, not testable ones.
describe('ScrollArea', () => {
  it('keeps the content it was handed', () => {
    render(
      <ScrollArea label="Turns" maxHeight="8rem">
        <p>1,284 turns</p>
      </ScrollArea>,
    );

    const turnsText = screen.getByText('1,284 turns');

    expect(turnsText).not.toBeNull();
  });

  it('draws a bar for each axis, because either may be the one that overflows', () => {
    const { container } = render(
      <ScrollArea label="Turns">
        <p>1,284 turns</p>
      </ScrollArea>,
    );

    const bars = [...container.querySelectorAll('[data-part="scrollbar"]')]
      .map((bar) => {
        return bar.getAttribute('data-orientation');
      });

    expect(bars).toStrictEqual(['vertical', 'horizontal']);
  });

  it('names what takes the focus, and not a machine\'s own list', () => {
    const { rerender } = render(<ScrollArea label="Turns">1,284 turns</ScrollArea>);

    const named = screen.queryByRole('region', { name: 'Turns' });

    rerender(<ScrollArea viewportProps={LIST}>1,284 turns</ScrollArea>);

    const list = screen.getByRole('listbox');
    const name = list.getAttribute('aria-label');

    expect(named).not.toBeNull();
    expect(name).toBeNull();
  });

  it('scrolls the viewport rather than the box around it', () => {
    const { container } = render(
      <ScrollArea label="Turns">
        <p>1,284 turns</p>
      </ScrollArea>,
    );

    const viewport = container.querySelector('[data-part="viewport"]');

    expect(viewport?.getAttribute('style')).toContain('overflow: auto');
  });
});
