import { Avatar } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const IMAGE = '.burni-avatar__image';
const FALLBACK = '.burni-avatar__fallback';
const WIDE = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="90" height="30"/>');
const PICTURE = `data:image/svg+xml,${WIDE}`;

const shown = (): string[] => {
  const parts = [IMAGE, FALLBACK];

  return parts
    .filter((selector) => {
      return all(selector)
        .some((element) => {
          return element.checkVisibility({ visibilityProperty: true });
        });
    });
};

describe('Avatar', () => {
  it('is a circle that grows with its size, its letters with it', async () => {
    await stage.draw(
      <>
        <Avatar name="Ada Lovelace" size="sm" />
        <Avatar name="Ada Lovelace" />
        <Avatar name="Ada Lovelace" size="lg" />
      </>,
    );

    const boxes = all('.burni-avatar')
      .map((avatar) => {
        return `${String(avatar.offsetWidth)} ${String(avatar.offsetHeight)}`;
      });
    const letters = new Set(styles(FALLBACK, 'font-size'));

    expect(boxes).toEqual([
      '20 20',
      '28 28',
      '40 40',
    ]);

    const [letterCase] = styles(FALLBACK, 'text-transform');

    expect(letters.size).toBe(3);
    expect(letterCase).toBe('uppercase');
  });

  it('fills itself with the picture, and goes back to the letters without one', async () => {
    await stage.draw(<Avatar name="Ada Lovelace" src={PICTURE} />);
    await expect.poll(shown).toEqual([IMAGE]);

    const image = one(IMAGE);

    expect([image.offsetWidth, image.offsetHeight]).toEqual([28, 28]);
    expect(getComputedStyle(image).objectFit).toBe('cover');

    await stage.draw(<Avatar name="Ada Lovelace" />);
    await expect.poll(shown).toEqual([FALLBACK]);
  });

  it('fades the picture in over the letters', async () => {
    await stage.draw(<Avatar name="Ada Lovelace" />);

    const eased: string[] = [];

    stage
      .host()
      .addEventListener('transitionrun', ({ propertyName }) => {
        eased.push(propertyName);
      });

    await stage.draw(<Avatar name="Ada Lovelace" src={PICTURE} />);

    await expect.poll(() => {
      return eased;
    }).toEqual(expect.arrayContaining(['opacity', 'visibility']));
  });

  it('keeps the letters when the picture cannot be read', async () => {
    await stage.draw(<Avatar name="Ada Lovelace" src="data:image/png,broken" />);

    await expect.poll(shown).toEqual([FALLBACK]);
  });
});
