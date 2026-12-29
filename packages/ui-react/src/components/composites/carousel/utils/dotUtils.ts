import { clamp } from 'es-toolkit';

// Which page the scroller stands on, in parts of a page while it is between two.
const placeAt = (points: readonly number[], scrolled: number): number => {
  let place = -1;
  let before = -1;

  for (const point of points) {
    // From right to left both run below zero.
    const at = Math.abs(point);

    place += clamp((Math.abs(scrolled) - before) / (at - before), 0, 1);
    before = at;
  }

  return Math.max(place, 0);
};

// Tells every dot how much of the current page is its own, so the dots move as the slides do, a swipe included.
export const spreadDots = (dots: Element, points: readonly number[], scrolled: number): void => {
  const place = placeAt(points, scrolled);

  dots
    .querySelectorAll<HTMLElement>('.burni-carousel__dot')
    .forEach((dot, page) => {
      const share = Math.max(0, 1 - Math.abs(place - page));

      dot.style.setProperty('--burni-carousel-share', String(share));
    });
};
