import { motionCss, rise } from '@burni-ui/tokens';
import { renderHook } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  type MockInstance,
  vi,
} from 'vitest';

import {
  type StepPlace,
  type StepTravel,
  useStepTravel,
} from './useStepTravel.ts';

interface Tour {
  readonly card: Box;
  readonly scrim: Box;
  readonly travel: StepTravel;
  readonly draw: (next: StepPlace) => void;
  // As the tour does it: looks at the step it leaves, then draws the next one where it goes.
  readonly go: (next: StepPlace, box: DOMRect) => void;
}

interface Box {
  readonly element: HTMLDivElement;
  readonly animate: MockInstance<HTMLDivElement['animate']>;
}

const RADIUS = 8;
const CLOCK = {
  duration: rise.visualDuration * 1000,
  easing: motionCss['motion-toggle-ease'],
};
const LIGHT = new DOMRect(100, 50, 80, 40);
const LIT = 'path(evenodd, "M 0 0 H 1024 V 768 H 0 Z '
  + 'M 108 50 h 64 a 8 8 0 0 1 8 8 v 24 a 8 8 0 0 1 -8 8 '
  + 'h -64 a 8 8 0 0 1 -8 -8 v -24 a 8 8 0 0 1 8 -8 Z")';
const SHUT = 'path(evenodd, "M 0 0 H 1024 V 768 H 0 Z '
  + 'M 140 70 h 0 a 0 0 0 0 1 0 0 v 0 a 0 0 0 0 1 0 0 '
  + 'h 0 a 0 0 0 0 1 0 0 v 0 a 0 0 0 0 1 0 0 Z")';

const START = new DOMRect(200, 120, 300, 100);
const NEXT = new DOMRect(360, 300, 300, 160);

const moveTo = (element: HTMLElement, box: DOMRect): void => {
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(box);
  vi.spyOn(element, 'offsetHeight', 'get').mockReturnValue(box.height);
};

const cancel = vi.fn<() => void>();

const boxAt = (box: DOMRect): Box => {
  const element = document.createElement('div');

  moveTo(element, box);

  const animate = vi.spyOn(element, 'animate')
    .mockImplementation(() => {
      const trip = new Animation();

      vi.spyOn(trip, 'cancel').mockImplementation(cancel);

      return trip;
    });

  const drawn: Box = {
    element,
    animate,
  };

  return drawn;
};

const placeOf = (card: HTMLElement | null, stepId: string, pointing: boolean): StepPlace => {
  const place: StepPlace = {
    card,
    stepId,
    pointing,
    placed: true,
  };

  return place;
};

const startTour = (pointing: boolean, box: DOMRect = START): Tour => {
  const card = boxAt(box);
  const scrim = boxAt(new DOMRect(0, 0, 1024, 768));
  const initialProps = placeOf(card.element, 'one', pointing);
  const { result, rerender } = renderHook((place: StepPlace) => {
    return useStepTravel(place, RADIUS);
  }, { initialProps });
  const { current: travel } = result;

  let attached = travel.scrimRef;
  let detach = attached(scrim.element);

  travel.lightRef.current = pointing ? boxAt(LIGHT).element : null;

  const tour: Tour = {
    card,
    scrim,
    travel,
    draw: rerender,
    go: (next, nextBox) => {
      result.current.look();
      moveTo(card.element, nextBox);
      rerender(next);

      // As React does: a ref that stays the same is left alone.
      if (result.current.scrimRef !== attached) {
        detach?.();
        attached = result.current.scrimRef;
        detach = attached(scrim.element);
      }
    },
  };

  return tour;
};

describe('useStepTravel', () => {
  beforeEach(() => {
    vi.stubGlobal('innerWidth', 1024);
    vi.stubGlobal('innerHeight', 768);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cancel.mockClear();
    vi.unstubAllGlobals();
  });

  it.each([
    [
      'from a target to the middle',
      true,
      false,
      '-160px -180px',
    ],
    [
      'from the middle to a target',
      false,
      true,
      '-160px -180px',
    ],
    [
      'from the middle to the middle',
      false,
      false,
      '-160px -180px',
    ],
    [
      'from target to target, where the machine glides it',
      true,
      true,
      '0px 0px',
    ],
  ])('grows the card to its new height %s', (_, from, to, translate) => {
    const { card, go } = startTour(from);
    const next = placeOf(card.element, 'two', to);

    go(next, NEXT);

    expect(card.animate).toHaveBeenCalledExactlyOnceWith([
      {
        height: '100px',
        marginBottom: '60px',
        translate,
      },
      {
        height: '160px',
        marginBottom: '0px',
        translate: '0px 0px',
      },
    ], CLOCK);
  });

  it('closes the light on the target it leaves for the middle', () => {
    const {
      card,
      scrim,
      go,
    } = startTour(true);
    const next = placeOf(card.element, 'two', false);

    go(next, NEXT);

    expect(scrim.animate).toHaveBeenCalledExactlyOnceWith({ clipPath: [LIT, SHUT] }, CLOCK);
  });

  it.each([
    [
      'the next step has a target of its own',
      true,
      true,
    ],
    [
      'there was no light',
      false,
      false,
    ],
  ])('leaves the scrim alone where %s', (_, from, to) => {
    const {
      card,
      scrim,
      go,
    } = startTour(from);
    const next = placeOf(card.element, 'two', to);

    go(next, NEXT);

    expect(scrim.animate).not.toHaveBeenCalled();
  });

  it('drops a trip still under way for the next one', () => {
    const { card, go } = startTour(true);
    const two = placeOf(card.element, 'two', true);
    const three = placeOf(card.element, 'three', true);

    go(two, NEXT);

    expect(cancel).not.toHaveBeenCalled();

    go(three, START);

    expect(card.animate).toHaveBeenCalledTimes(2);
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  it('does not set out again on a draw that changes no step', () => {
    const {
      card,
      draw,
      go,
    } = startTour(true);

    go(placeOf(card.element, 'two', true), NEXT);
    draw(placeOf(card.element, 'two', true));

    expect(card.animate).toHaveBeenCalledTimes(1);
  });

  it('shows the first step where it is', () => {
    const { card, draw } = startTour(true);
    const next = placeOf(card.element, 'two', true);

    draw(next);

    expect(card.animate).not.toHaveBeenCalled();
  });

  it('does not carry a card from where it was not drawn', () => {
    const { card, go } = startTour(true, new DOMRect());
    const next = placeOf(card.element, 'two', true);

    go(next, NEXT);

    expect(card.animate).not.toHaveBeenCalled();
  });

  it('carries nothing to a card that was not there to be seen', () => {
    const { element, animate } = boxAt(NEXT);
    const initialProps = placeOf(null, 'one', true);
    const { result, rerender } = renderHook((place: StepPlace) => {
      return useStepTravel(place, RADIUS);
    }, { initialProps });
    const next = placeOf(element, 'two', true);

    result.current.look();
    rerender(next);

    expect(animate).not.toHaveBeenCalled();
  });

  it('carries nothing once the card is gone', () => {
    const { card, go } = startTour(true);
    const closed = placeOf(null, 'two', true);

    go(closed, NEXT);

    expect(card.animate).not.toHaveBeenCalled();
  });

  it('moves nothing for a reader who asks for less motion', () => {
    const query = window.matchMedia('all');

    vi.spyOn(query, 'matches', 'get').mockReturnValue(true);
    vi.spyOn(window, 'matchMedia').mockReturnValue(query);

    const {
      card,
      scrim,
      go,
    } = startTour(true);
    const next = placeOf(card.element, 'two', false);

    go(next, NEXT);

    expect(card.animate).not.toHaveBeenCalled();
    expect(scrim.animate).not.toHaveBeenCalled();
  });
});
