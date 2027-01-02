import { render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useTravel } from './useTravel.ts';

import type { FC } from 'react';

interface ItemsProps {
  readonly current: string | null;
}

type Look = readonly [
  name: string | undefined,
  transition: string,
  translate: string,
  scale: string,
];

const PLACES = new Map([
  ['home', new DOMRect(10, 20, 100, 30)],
  ['news', new DOMRect(150, 60, 50, 60)],
]);

const measured: Look[] = [];

const lookOf = ({ dataset, style }: HTMLElement): Look => {
  const look: Look = [
    dataset.testid,
    style.transition,
    style.translate,
    style.scale,
  ];

  return look;
};

const Items: FC<ItemsProps> = ({ current }) => {
  const markRef = useTravel();

  return current !== null && (
    <span
      key={current}
      ref={markRef}
      data-testid={current}
    />
  );
};

describe('useTravel', () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function measure(this: HTMLElement) {
        const look = lookOf(this);

        measured.push(look);

        const nowhere = new DOMRect();
        const name = String(this.dataset.testid);

        return PLACES.get(name) ?? nowhere;
      });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    measured.length = 0;
  });

  it('sets out from where the last mark was, at its size, and is let go from there', () => {
    const { rerender } = render(<Items current="home" />);
    const first = lookOf(screen.getByTestId('home'));

    rerender(<Items current="news" />);

    const last = lookOf(screen.getByTestId('news'));

    expect(first).toEqual([
      'home',
      '',
      '',
      '',
    ]);

    expect(measured).toEqual([
      [
        'home',
        '',
        '',
        '',
      ],
      [
        'news',
        'none',
        'none',
        'none',
      ],
      [
        'news',
        'none',
        '-140px -40px',
        '2 0.5',
      ],
    ]);

    expect(last).toEqual([
      'news',
      '',
      '',
      '',
    ]);
  });

  it('does not set out from a mark that was gone for a while', async () => {
    const { rerender } = render(<Items current="home" />);

    rerender(<Items current={null} />);
    await Promise.resolve();
    measured.length = 0;
    rerender(<Items current="news" />);

    expect(measured).toEqual([]);
  });
});
