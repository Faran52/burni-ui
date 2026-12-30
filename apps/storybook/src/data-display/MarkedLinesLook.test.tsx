import { CodeBlock, Diff } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  onTestFinished,
} from 'vitest';

import {
  all,
  createStage,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

// One of each colour the kit has for code.
const LINE = 'return call(JSON.parse, \'a\'); // done';
const READABLE = 4.5;
const FLARE = 0.05;
const FULL = 255;
const LINEAR_BELOW = 0.04045;

const FOUR = Array(4)
  .fill(LINE)
  .join('\n');
const SECOND = [2];
const THIRD = [3];
const FOURTH = [4];
const HUNKS = [{
  file: 'a.ts',
  oldStart: 1,
  newStart: 1,
  lines: [
    ` ${LINE}`,
    `-${LINE}`,
    `+${LINE}`,
  ],
}];

const pen = new OffscreenCanvas(1, 1)
  .getContext('2d', { willReadFrequently: true });

// How bright the last colour is, laid over the others.
const lightOf = (colours: readonly string[]): number => {
  if (pen === null) {
    throw new Error('No canvas to mix colours on.');
  }

  for (const colour of colours) {
    pen.fillStyle = colour;
    pen.fillRect(0, 0, 1, 1);
  }

  const [
    red = 0,
    green = 0,
    blue = 0,
  ] = Array.from(pen.getImageData(0, 0, 1, 1).data)
    .map((channel) => {
      const part = channel / FULL;

      return part <= LINEAR_BELOW ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
    });

  return (0.2126 * red) + (0.7152 * green) + (0.0722 * blue);
};

const backdropOf = (element: Element): string[] => {
  const { parentElement } = element;
  const { backgroundColor } = getComputedStyle(element);

  const behind = parentElement === null ? [] : backdropOf(parentElement);
  const backdrop = [...behind, backgroundColor];

  return backdrop;
};

const contrastOf = (element: Element): number => {
  const backdrop = backdropOf(element);
  const behind = lightOf(backdrop);
  const text = lightOf([...backdrop, getComputedStyle(element).color]);

  return (Math.max(behind, text) + FLARE) / (Math.min(behind, text) + FLARE);
};

const faint = (selector: string): string[] => {
  return all(selector)
    .filter((element) => {
      return element.textContent !== '' && contrastOf(element) < READABLE;
    })
    .map((element) => {
      return `${element.dataset.token ?? element.className.split(' ')[0] ?? ''} ${contrastOf(element).toFixed(2)}`;
    });
};

const inTheme = (theme: string): void => {
  const { dataset, style } = document.documentElement;

  dataset.theme = theme;
  style.backgroundColor = 'var(--background)';

  onTestFinished(() => {
    delete dataset.theme;
    style.removeProperty('background-color');
  });
};

describe.each(['light', 'dark'])('a marked line in the %s theme', (theme) => {
  it('can be read in a CodeBlock, whatever its mark', async () => {
    inTheme(theme);

    await stage.draw(
      <CodeBlock
        code={FOUR}
        language="ts"
        lineNumbers
        highlightLines={SECOND}
        addedLines={THIRD}
        removedLines={FOURTH}
      />,
    );

    const kinds = new Set(all('.burni-code-token')
      .map(({ dataset }) => {
        return dataset.token;
      }));
    const tooFaint = faint('.burni-code-block__line[data-mark] *');
    const marks = styles('.burni-code-block__line', 'background-color');

    expect(kinds.size).toBe(7);
    expect(marks).toHaveLength(4);
    expect(tooFaint).toEqual([]);
  });

  it('can be read in a Diff', async () => {
    inTheme(theme);

    await stage.draw(<Diff hunks={HUNKS} />);

    const tooFaint = faint('.burni-diff__line[data-mark] *');

    expect(tooFaint).toEqual([]);
  });
});
