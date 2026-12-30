import {
  Clipboard,
  type ClipboardProps,
  ToastProvider,
} from '@burni-ui/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const BUTTON = '.burni-clipboard';
const COPY = '.burni-clipboard__copy';
const COPIED = '.burni-clipboard__copied';
const STATUS = '.burni-clipboard__status';

let drawn = 0;

const draw = async (props: Partial<ClipboardProps> = {}): Promise<void> => {
  drawn += 1;

  await stage.draw(
    <Clipboard
      key={drawn}
      value="pnpm"
      {...props}
    />,
  );
};

const marks = (): string => {
  const shown = [COPY, COPIED]
    .map((mark) => {
      return styles(mark, 'visibility').join(' ');
    });

  return shown.join(' ');
};

const middleOf = (selector: string): number[] => {
  const {
    left,
    top,
    width,
    height,
  } = one(selector).getBoundingClientRect();
  const middle = [left + (width / 2), top + (height / 2)];

  return middle;
};

const sizeOf = (): number[] => {
  const { offsetWidth, offsetHeight } = one(BUTTON);

  const size = [offsetWidth, offsetHeight];

  return size;
};

beforeEach(() => {
  vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Clipboard', () => {
  it('trades its mark for a tick in the same place, then goes back, and keeps the focus', async () => {
    await draw({ timeout: 1000 });

    const rest = marks();
    const size = sizeOf();
    const middle = middleOf(BUTTON);
    const copyMiddle = middleOf(`${COPY} svg`);

    await userEvent.click(one(BUTTON));
    await expect.poll(marks).toBe('hidden visible');

    await still(`${COPY}, ${COPIED}`);

    const tickMiddle = middleOf(`${COPIED} svg`);
    const after = sizeOf();

    expect(rest).toBe('visible hidden');
    expect(copyMiddle).toEqual(middle);
    expect(tickMiddle).toEqual(middle);
    expect(after).toEqual(size);

    await expect.poll(marks, { timeout: 5000 }).toBe('visible hidden');

    const focused = document.activeElement === one(BUTTON);

    expect(focused).toBe(true);
  });

  it('fades one mark out as the other fades in', async () => {
    await draw();

    const pair = [COPY, COPIED];
    const faded = new Set<string>();

    for (const mark of pair) {
      one(mark)
        .addEventListener('transitionrun', ({ propertyName }) => {
          if (propertyName === 'opacity') {
            faded.add(mark);
          }
        });
    }

    await userEvent.click(one(BUTTON));

    await expect.poll(() => {
      return faded.size;
    }).toBe(pair.length);
  });

  it('is a small ghost until it is told otherwise', async () => {
    await draw();

    const usual = sizeOf();
    const ghost = one(BUTTON).dataset.variant;

    await draw({
      size: 'md',
      variant: 'subtle',
      className: 'mine',
    });

    const larger = sizeOf();
    const subtle = one('.mine').dataset.variant;

    expect(usual).toEqual([28, 28]);
    expect(ghost).toBe('ghost');
    expect(larger).toEqual([36, 36]);
    expect(subtle).toBe('subtle');
  });

  it('says that it copied without showing it or taking room', async () => {
    await draw();
    await userEvent.click(one(BUTTON));

    await expect.poll(() => {
      return one(STATUS).textContent;
    }).toBe('Copied to clipboard');

    const { width } = one(STATUS).getBoundingClientRect();
    const inside = stage
      .host()
      .contains(one(STATUS));

    expect(width).toBe(1);
    expect(inside).toBe(false);
  });

  it('leaves the word to the toast where there is one, for as long as its tick', async () => {
    await stage.draw(<ToastProvider><Clipboard value="pnpm" timeout={600} /></ToastProvider>);
    await userEvent.click(one(BUTTON));

    const toasts = (): number => {
      return document.querySelectorAll('[data-tone="success"]').length;
    };

    await expect.poll(toasts).toBeGreaterThan(0);

    const spare = document.querySelector(STATUS);

    expect(spare).toBeNull();

    await expect.poll(toasts, { timeout: 3000 }).toBe(0);
  });
});
