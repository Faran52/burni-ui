import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { LayerContext, portal } from './portalUtils.tsx';

describe('portal', () => {
  it('waits for the dialog it is in, rather than landing in the page the dialog makes inert', () => {
    const layer = document.body.appendChild(document.createElement('div'));

    const within = (value: HTMLElement | null) => {
      return <LayerContext value={value}>{portal('Tip')}</LayerContext>;
    };

    const { rerender } = render(within(null));
    const early = screen.queryByText('Tip');

    expect(early).toBeNull();

    rerender(within(layer));

    expect(layer.textContent).toBe('Tip');
    expect(layer.firstElementChild?.classList).toContain('burni-layer');

    layer.remove();
  });
});
