import {
  dismiss,
  motionCss,
  toggle,
} from '@burni-ui/tokens';
import { render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  type MockInstance,
  vi,
} from 'vitest';

import { useFlow } from './useFlow.ts';

interface ListProps {
  // Each item, and where it is drawn: `left top`.
  readonly items: Readonly<Record<string, string>>;
}

const List = ({ items }: ListProps) => {
  const listRef = useFlow();
  const entries = Object.entries(items);

  return (
    <div ref={listRef} data-testid="list">
      {entries
        .map(([name, spot]) => {
          return (
            <div
              key={name}
              data-part="item"
              data-spot={spot}
              data-testid={name}
              id={name}
            >
              <button
                data-part="remove"
                id={`${name}-remove`}
                type="button"
              >
                {name}
              </button>
            </div>
          );
        })}
    </div>
  );
};

const draw = (first: ListProps['items']): ((next: ListProps['items']) => void) => {
  const { rerender } = render(<List items={first} />);

  return (next) => {
    rerender(<List items={next} />);
  };
};

const spotOf = (element: HTMLElement): readonly number[] => {
  const { spot = '' } = element.dataset;

  return spot
    .split(' ')
    .map(Number);
};

const SETTLES = [
  {
    opacity: [0, 1],
    scale: ['.96', '1'],
  },
  {
    duration: toggle.duration * 1000,
    easing: motionCss['motion-pop-ease'],
  },
];

const glidesFrom = (place: string): readonly object[] => {
  const glide = [
    { translate: [place, '0px 0px'] },
    {
      duration: toggle.duration * 1000,
      easing: motionCss['motion-pop-ease'],
      composite: 'add',
    },
  ];

  return glide;
};

describe('useFlow', () => {
  let animate: MockInstance<Element['animate']>;

  const movesOf = (element: Element): readonly unknown[] => {
    return animate.mock.calls
      .filter((_, call) => {
        return animate.mock.contexts[call] === element;
      });
  };

  const ghostOf = (name: string): HTMLElement => {
    return screen.getByText(name).parentElement ?? document.body;
  };

  beforeEach(() => {
    animate = vi.spyOn(Element.prototype, 'animate');

    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get')
      .mockImplementation(function left(this: HTMLElement) {
        const [left = 0] = spotOf(this);

        return left;
      });

    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get')
      .mockImplementation(function top(this: HTMLElement) {
        const [, top = 0] = spotOf(this);

        return top;
      });

    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(40);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('draws the first items where they are', () => {
    draw({ one: '0 0', two: '50 0' });

    expect(animate).not.toHaveBeenCalled();
  });

  it('settles a new item in, and leaves the ones that did not move', () => {
    const redraw = draw({ one: '0 0' });

    redraw({ one: '0 0', two: '50 0' });

    const one = movesOf(screen.getByTestId('one'));
    const two = movesOf(screen.getByTestId('two'));

    expect(one).toEqual([]);
    expect(two).toEqual([SETTLES]);
  });

  it.each([
    [
      'along its row',
      '110 7',
      '50 7',
      '60px 0px',
    ],
    [
      'up its column',
      '5 90',
      '5 30',
      '0px 60px',
    ],
  ])('glides an item %s to where it is drawn now', (_, before, after, from) => {
    const redraw = draw({ one: '5 7', two: before });

    redraw({ two: after });

    const moves = movesOf(screen.getByTestId('two'));

    expect(moves).toEqual([glidesFrom(from)]);
  });

  it('settles an item that goes to another row, which would cross the others on its way', () => {
    const redraw = draw({ one: '0 0', two: '0 30' });

    redraw({ two: '50 0' });

    const moves = movesOf(screen.getByTestId('two'));

    expect(moves).toEqual([SETTLES]);
  });

  it('measures from the last draw, also one that moved nothing in or out', () => {
    const redraw = draw({ one: '0 0', two: '50 0' });

    redraw({ one: '0 0', two: '80 0' });

    expect(animate).not.toHaveBeenCalled();

    redraw({ two: '0 0' });

    const moves = movesOf(screen.getByTestId('two'));

    expect(moves).toEqual([glidesFrom('80px 0px')]);
  });

  it('swaps one item for another without a move', () => {
    const redraw = draw({ one: '0 0', two: '50 0' });

    redraw({ one: '0 0', three: '50 0' });

    expect(animate).not.toHaveBeenCalled();
    const two = screen.queryByText('two');

    expect(two).toBeNull();
  });

  it('fades a picture of a removed item out where it was, then takes it away', () => {
    const redraw = draw({ one: '0 0', two: '50 30' });

    redraw({ one: '0 0' });

    const ghost = ghostOf('two');

    expect(ghost.style).toMatchObject({
      position: 'absolute',
      left: '50px',
      top: '30px',
      width: '40px',
      pointerEvents: 'none',
    });

    const moves = movesOf(ghost);

    expect(moves).toEqual([[
      {
        opacity: [1, 0],
        scale: ['1', '.96'],
      },
      {
        duration: dismiss.duration * 1000,
        easing: motionCss['motion-ease'],
        fill: 'forwards',
      },
    ]]);

    ghost
      .getAnimations()
      .forEach((animation) => {
        animation.finish();
      });

    const two = screen.queryByText('two');

    expect(two).toBeNull();
  });

  it('keeps the picture of a removed item out of reach, and out of every lookup', () => {
    const redraw = draw({ one: '0 0', two: '50 0' });

    redraw({ one: '0 0' });

    const ghost = ghostOf('two');

    expect(ghost).toMatchObject({
      inert: true,
      ariaHidden: 'true',
    });

    const ids = document.querySelectorAll('#two, #two-remove');
    const parts = document.querySelectorAll('[data-part]');

    expect(ids).toHaveLength(0);
    expect(parts).toHaveLength(2);
  });

  it('moves nothing for a reader who asks for less motion', () => {
    const query = window.matchMedia('all');

    vi.spyOn(query, 'matches', 'get').mockReturnValue(true);
    vi.spyOn(window, 'matchMedia').mockReturnValue(query);

    const redraw = draw({ one: '0 0', two: '50 0' });

    redraw({ two: '0 0' });

    expect(animate).not.toHaveBeenCalled();
    const one = screen.queryByText('one');

    expect(one).toBeNull();
  });
});
