import { TagsInput } from '@components/inputs/tags-input/TagsInput.tsx';
import { cleanup, render } from '@testing-library/react';
import { noop } from 'es-toolkit';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { TOGGLE_CLOCK } from './animationUtils.ts';

const moved = vi.fn<(element: Element, keyframes: unknown, clock: unknown) => void>();
const LABELS = ['one'];
const watched = new Map<Element, () => void>();

class Watcher implements ResizeObserver {
  readonly #onResize: () => void;
  #target: Element | undefined;

  constructor(onResize: () => void) {
    this.#onResize = onResize;
  }

  observe(target: Element): void {
    this.#target = target;
    watched.set(target, this.#onResize);
  }

  unobserve(target: Element): void {
    watched.delete(target);
  }

  disconnect(): void {
    if (this.#target !== undefined) {
      this.unobserve(this.#target);
    }
  }
}

const drawTags = (): HTMLElement => {
  render(
    <TagsInput
      label="Labels"
      value={LABELS}
      onValueChange={noop}
    />,
  );

  const tags = document.querySelector<HTMLElement>('.burni-tags-input__tags');

  if (tags === null) {
    throw new Error('no tags drawn');
  }

  return tags;
};

const resize = (content: HTMLElement, height: number, panelHeight: number = height): void => {
  vi.spyOn(content, 'offsetHeight', 'get').mockReturnValue(height);

  if (content.parentElement !== null) {
    vi.spyOn(content.parentElement, 'offsetHeight', 'get').mockReturnValue(panelHeight);
  }

  watched.get(content)?.();
};

describe('easeHeight', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', Watcher);

    vi.spyOn(Element.prototype, 'animate')
      .mockImplementation(function animate(this: Element, keyframes, clock) {
        moved(this, keyframes, clock);

        return new Animation();
      });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    moved.mockClear();
    watched.clear();
  });

  it('takes its first height at once, and eases to each one after it', () => {
    const tags = drawTags();

    resize(tags, 30);

    expect(moved).not.toHaveBeenCalled();

    resize(tags, 60);
    resize(tags, 40);

    expect(moved.mock.calls).toEqual([
      [
        tags.parentElement,
        { height: ['30px', '60px'] },
        TOGGLE_CLOCK,
      ],
      [
        tags.parentElement,
        { height: ['60px', '40px'] },
        TOGGLE_CLOCK,
      ],
    ]);
  });

  it('sets out from where a panel still under way has got to', () => {
    const tags = drawTags();

    resize(tags, 30);
    resize(tags, 60, 45);

    expect(moved).toHaveBeenCalledExactlyOnceWith(
      tags.parentElement,
      { height: ['45px', '60px'] },
      TOGGLE_CLOCK,
    );
  });

  it('just takes its height as it is hidden, and as it is shown again', () => {
    const tags = drawTags();

    resize(tags, 30);
    resize(tags, 0);
    resize(tags, 60);

    expect(moved).not.toHaveBeenCalled();
  });

  it('just takes its height for a reader who asks for less motion', () => {
    const query = window.matchMedia('all');

    vi.spyOn(window, 'matchMedia').mockReturnValue(query);

    const tags = drawTags();

    resize(tags, 30);
    resize(tags, 60);

    expect(moved).not.toHaveBeenCalled();
  });

  it('waits out content that the page took out of its panel', () => {
    const tags = drawTags();
    const { parentElement: panel } = tags;

    resize(tags, 30);
    tags.remove();
    resize(tags, 0);
    panel?.append(tags);
    resize(tags, 60);

    expect(moved).not.toHaveBeenCalled();
  });

  it('watches no content that has left the page', () => {
    const tags = drawTags();
    const before = watched.has(tags);

    cleanup();

    const after = watched.has(tags);

    expect(before).toBe(true);
    expect(after).toBe(false);
  });
});
