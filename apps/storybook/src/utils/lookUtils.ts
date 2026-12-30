import {
  createElement,
  type FC,
  type ReactNode,
  useLayoutEffect,
} from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
  afterEach,
  beforeAll,
  beforeEach,
} from 'vitest';
import { userEvent } from 'vitest/browser';

interface Stage {
  readonly host: () => HTMLElement;
  readonly draw: (node: ReactNode) => Promise<void>;
}

interface DrawnProps {
  readonly children?: ReactNode;
  readonly onDrawn: () => void;
}

const Drawn: FC<DrawnProps> = ({ children, onDrawn }) => {
  useLayoutEffect(onDrawn, [onDrawn]);

  return children;
};

export const nextFrame = async (): Promise<void> => {
  await new Promise(requestAnimationFrame);
};

// A place of a known width to draw in, fresh for each test.
export const createStage = (): Stage => {
  let host: HTMLElement;
  let root: Root;

  // The pointer is still where the file before this one left it.
  beforeAll(async () => {
    await userEvent.unhover(document.body);
  });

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
      // React draws in its own time, which on a busy machine is past any number of frames.
      await new Promise<void>((resolve) => {
        const drawn = createElement(Drawn, { onDrawn: resolve }, node);

        root.render(drawn);
      });

      await nextFrame();
      await nextFrame();
    },
  };

  return stage;
};

// Once nothing on it is on its way any more, such as a focus ring closing in.
export const still = async (selector: string): Promise<void> => {
  const moving = all(selector)
    .flatMap((element) => {
      return element.getAnimations();
    })
    .filter(({ playState }) => {
      return playState === 'running';
    })
    .map(async (animation) => {
      await animation.finished;
    });

  if (moving.length > 0) {
    // One that is cut short makes way for the next, or for rest.
    await Promise.allSettled(moving);
    await still(selector);
  }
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

// The styles on their way to another value.
export const running = (selector: string): string[] => {
  return all(selector)
    .flatMap((element) => {
      return element.getAnimations();
    })
    .filter((animation) => {
      return animation instanceof CSSTransition;
    })
    .map((animation) => {
      return animation.transitionProperty;
    });
};
