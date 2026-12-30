import { vi } from 'vitest';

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
