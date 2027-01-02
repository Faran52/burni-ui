import {
  describe,
  expect,
  it,
} from 'vitest';

import { spreadDots } from './dotUtils.ts';

const sharesAt = (points: readonly number[], scrolled: number): string[] => {
  const dots = document.createElement('div');

  dots.append(...points
    .map(() => {
      const dot = document.createElement('button');

      dot.className = 'burni-carousel__dot';

      return dot;
    }));

  spreadDots(dots, points, scrolled);

  const shares = [...dots.querySelectorAll('button')]
    .map((dot) => {
      return dot.style.getPropertyValue('--burni-carousel-share');
    });

  return shares;
};

describe('spreadDots', () => {
  it.each([
    [
      'gives the first dot the whole page at the start',
      0,
      [
        '1',
        '0',
        '0',
      ],
    ],
    [
      'splits the page between two dots on the way from one to the next',
      25,
      [
        '0.75',
        '0.25',
        '0',
      ],
    ],
    [
      'gives the whole page to the dot it arrives at',
      100,
      [
        '0',
        '1',
        '0',
      ],
    ],
    [
      'reckons with a last page that is a shorter way off',
      120,
      [
        '0',
        '0.5',
        '0.5',
      ],
    ],
    [
      'stays on the last dot when pulled past the end',
      300,
      [
        '0',
        '0',
        '1',
      ],
    ],
  ])('%s', (_, scrolled, expected) => {
    const shares = sharesAt([
      0,
      100,
      140,
    ], scrolled);

    expect(shares).toEqual(expected);
  });

  it('goes the same way from right to left, where the scroller counts below zero', () => {
    const shares = sharesAt([
      0,
      -100,
      -200,
    ], -125);

    expect(shares).toEqual([
      '0',
      '0.75',
      '0.25',
    ]);
  });
});
