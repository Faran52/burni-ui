import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach } from 'vitest';
import { userEvent } from 'vitest/browser';

import type { ReactNode } from 'react';

interface Stage {
  readonly host: () => HTMLElement;
  readonly draw: (node: ReactNode) => Promise<void>;
}

export const nextFrame = async (): Promise<void> => {
  await new Promise(requestAnimationFrame);
};

// A place of a known width to draw in, fresh for each test.
export const createStage = (): Stage => {
  let host: HTMLElement;
  let root: Root;

  beforeEach(() => {
    host = document.body.appendChild(document.createElement('div'));
    host.style.width = '600px';
    root = createRoot(host);
  });

  afterEach(async () => {
    root.unmount();
    host.remove();
    await userEvent.unhover(document.body);
  });

  const stage: Stage = {
    host: () => {
      return host;
    },
    draw: async (node) => {
      root.render(node);
      await nextFrame();
      await nextFrame();
    },
  };

  return stage;
};

// The whole page, since a popup is drawn outside what opened it.
export const all = (selector: string): HTMLElement[] => {
  const found = document.querySelectorAll<HTMLElement>(selector);

  return Array.from(found);
};

export const one = (selector: string): HTMLElement => {
  const [element] = all(selector);

  if (element === undefined) {
    throw new Error(`Nothing matches ${selector}.`);
  }

  return element;
};

export const styles = (selector: string, property: string): string[] => {
  return all(selector)
    .map((element) => {
      return getComputedStyle(element).getPropertyValue(property);
    });
};
