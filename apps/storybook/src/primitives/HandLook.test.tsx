import { AngleSlider, Slider } from '@burni-ui/react';
import { type FC, useSyncExternalStore } from 'react';
import { expect, it } from 'vitest';
import { cdp } from 'vitest/browser';

import {
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

import type {} from '@vitest/browser-playwright';

type MouseEventType = 'mousePressed' | 'mouseMoved' | 'mouseReleased';

interface OwnedProps {
  readonly control: typeof Slider | typeof AngleSlider;
}

const stage = createStage();
const listeners = new Set<() => void>();
const START = 40;

let shared = START;

const readShared = (): number => {
  return shared;
};

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);

  return () => {
    listeners.delete(onChange);
  };
};

const setShared = (value: number): void => {
  shared = value;

  listeners
    .forEach((listener) => {
      listener();
    });
};

// A store outside React is drawn at once, between one listener of a move and the next.
const Owned: FC<OwnedProps> = ({ control: Control }) => {
  const value = useSyncExternalStore(subscribe, readShared);

  return (
    <Control
      label="Shared"
      value={value}
      onValueChange={setShared}
    />
  );
};

const middle = (selector: string): readonly [number, number] => {
  const {
    x,
    y,
    width,
    height,
  } = one(selector).getBoundingClientRect();

  const point = [x + width / 2, y + height / 2] as const;

  return point;
};

// A made-up move runs all its listeners before anything is drawn, so it takes a real pointer.
const mouse = async (type: MouseEventType, x: number, y: number): Promise<void> => {
  await cdp().send('Input.dispatchMouseEvent', {
    type,
    x,
    y,
    button: 'left',
    buttons: type === 'mouseReleased' ? 0 : 1,
    clickCount: 1,
  });
};

it.each([
  {
    name: 'slider',
    control: Slider,
  },
  {
    name: 'angle-slider',
    control: AngleSlider,
  },
])('keeps the knob of a $name in the hand while a store outside React holds its value', async ({ name, control }) => {
  const thumb = `.burni-${name}__thumb`;

  setShared(START);
  await stage.draw(<Owned control={control} />);

  await expect.poll(() => {
    return styles(thumb, 'visibility');
  }).toEqual(['visible']);

  const [x, y] = middle(thumb);
  const steps = [
    4,
    8,
    12,
    16,
  ];
  const seen: number[] = [];

  await mouse('mousePressed', x, y);

  for (const step of steps) {
    await mouse('mouseMoved', x + step, y);

    // Each move is followed before the next one, not caught up with at the end.
    await expect.poll(() => {
      const [now] = middle(thumb);

      return now;
    }).toBeGreaterThan(seen.at(-1) ?? x);

    const [now] = middle(thumb);

    seen.push(now);
  }

  await mouse('mouseReleased', x + 16, y);

  expect(seen).toHaveLength(steps.length);
});
