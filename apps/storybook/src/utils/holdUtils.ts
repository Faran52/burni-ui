import { onTestFinished, vi } from 'vitest';

import { all } from './lookUtils.ts';

// Every script animation stopped halfway, so how fast the machine is cannot matter.
export const holdHalfway = (): readonly Animation[] => {
  const held: Animation[] = [];

  vi.spyOn(Element.prototype, 'animate')
    .mockImplementation(function hold(this: Element, keyframes, options) {
      const effect = new KeyframeEffect(this, keyframes, options);
      const animation = new Animation(effect);

      animation.pause();
      animation.currentTime = Number(effect.getTiming().duration) / 2;
      held.push(animation);

      return animation;
    });

  return held;
};

// What leaves takes a minute over it, for a test to finish by hand.
export const slowLeaving = (): void => {
  const { style } = document.documentElement;

  style.setProperty('--motion-dismiss', '60s');

  onTestFinished(() => {
    style.removeProperty('--motion-dismiss');
  });
};

export const finishAll = (selector: string): void => {
  all(selector)
    .flatMap((element) => {
      return element.getAnimations({ subtree: true });
    })
    .forEach((animation) => {
      animation.finish();
    });
};
