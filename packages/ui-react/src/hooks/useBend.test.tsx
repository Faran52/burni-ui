import { Material, type MaterialProps } from '@components/layout/material/Material.tsx';
import { render } from '@testing-library/react';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useBend } from './useBend.ts';

import type { FC } from 'react';

interface PanelProps {
  readonly attach?: (panel: HTMLElement | null) => void;
}

interface Surroundings extends Omit<MaterialProps, 'children'> {
  readonly bent: number;
}

const CHROME = 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36';

const Panel: FC<PanelProps> = ({ attach }) => {
  return <p ref={useBend(attach)}>Words</p>;
};

describe('useBend', () => {
  const observed = new Set<Element>();

  beforeEach(() => {
    observed.clear();
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(CHROME);

    vi.stubGlobal('ResizeObserver', class {
      observe(element: Element): void {
        observed.add(element);
      }

      disconnect(): void {
        observed.clear();
      }
    });
  });

  it.each<Surroundings>([
    {
      tier: 'chrome',
      refraction: true,
      bent: 1,
    },
    {
      tier: 'chrome',
      refraction: false,
      bent: 0,
    },
    {
      tier: 'flat',
      refraction: true,
      bent: 0,
    },
    {
      tier: 'flat',
      refraction: false,
      bent: 0,
    },
  ])('bends $bent panels on $tier with refraction $refraction', ({ bent, ...material }) => {
    render(<Material {...material}><Panel /></Material>);

    expect(observed.size).toBe(bent);
  });

  it('straightens the panel as its surface goes flat', () => {
    const { rerender } = render(<Material tier="chrome"><Panel /></Material>);
    const before = observed.size;

    rerender(<Material tier="flat"><Panel /></Material>);

    expect(before).toBe(1);
    expect(observed.size).toBe(0);
  });

  it('hands the panel over, and takes it back as it goes', () => {
    const attach = vi.fn();
    const { container, unmount } = render(<Panel attach={attach} />);
    const panel = container.querySelector('p');

    unmount();

    expect(attach.mock.calls).toEqual([[panel], [null]]);
  });
});
