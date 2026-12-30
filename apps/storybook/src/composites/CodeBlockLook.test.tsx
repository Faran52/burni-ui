import {
  CodeBlock,
  CodeLine,
  OutputBlock,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';
import { setOut } from '../utils/transitionUtils.ts';

const stage = createStage();

const CODE = 'one\ntwo\nthree\nfour';
const BLOCK = <CodeBlock code={CODE} />;
const CODE_LINE = <CodeLine text="pnpm build" />;
const OUTPUT = <OutputBlock label="Output" text="Done" />;
const LINE = '.burni-code-block__line';
const SIGN = '.burni-code-block__diff-sign';
const SECOND = [2] as const;
const THIRD = [3] as const;
const FOURTH = [4] as const;

const textOf = (selector: string): string[] => {
  return all(selector)
    .map((element) => {
      return element.textContent;
    });
};

const spokenIn = (selector: string): (string | null)[] => {
  return all(selector)
    .map((element) => {
      return element.getAttribute('aria-hidden');
    });
};

describe('CodeBlock', () => {
  it('tints and flags each kind of line its own way', async () => {
    await stage.draw(
      <CodeBlock
        code={CODE}
        highlightLines={SECOND}
        addedLines={THIRD}
        removedLines={FOURTH}
      />,
    );

    const tints = styles(LINE, 'background-color');
    const distinct = new Set(tints);
    const marks = all(LINE)
      .map((line) => {
        return line.dataset.mark;
      });

    expect(distinct.size).toBe(4);

    expect(marks).toEqual([
      undefined,
      'highlighted',
      'added',
      'removed',
    ]);
  });

  it('signs a diff in its own colours, silently', async () => {
    await stage.draw(
      <CodeBlock
        code={CODE}
        highlightLines={SECOND}
        addedLines={THIRD}
        removedLines={FOURTH}
      />,
    );

    const signs = textOf(SIGN);
    const [
      plain,
      highlighted,
      added,
      removed,
    ] = styles(SIGN, 'color');
    const spoken = new Set(spokenIn(SIGN));
    const distinct = new Set([
      plain,
      added,
      removed,
    ]);

    expect(signs).toEqual([
      '',
      '',
      '+',
      '−',
    ]);

    expect(highlighted).toBe(plain);
    expect(distinct.size).toBe(3);
    expect(spoken).toEqual(new Set(['true']));
  });

  it('leaves room for signs only when a line was added or removed', async () => {
    const counts: number[] = [];

    const draw = async (added?: readonly number[], removed?: readonly number[]): Promise<void> => {
      await stage.draw(
        <CodeBlock
          code={CODE}
          highlightLines={SECOND}
          addedLines={added}
          removedLines={removed}
        />,
      );

      const { length } = all(SIGN);

      counts.push(length);
    };

    await draw();
    await draw(THIRD);
    await draw(undefined, FOURTH);

    expect(counts).toEqual([
      0,
      4,
      4,
    ]);
  });

  it('numbers its lines from one, silently, when asked', async () => {
    await stage.draw(<CodeBlock code={CODE} />);

    const bare = all('.burni-code-block__number');

    await stage.draw(<CodeBlock code={CODE} lineNumbers />);

    const numbers = textOf('.burni-code-block__number');
    const spoken = new Set(spokenIn('.burni-code-block__number'));

    expect(bare).toHaveLength(0);

    expect(numbers).toEqual([
      '1',
      '2',
      '3',
      '4',
    ]);

    expect(spoken).toEqual(new Set(['true']));
  });

  it('is as tall as its code, until it is given a limit to scroll within', async () => {
    await stage.draw(<CodeBlock code={CODE} />);

    const free = one('.burni-code-block__body');
    const { offsetHeight: whole, tabIndex: still } = free;
    const [limit] = styles('.burni-code-block__body', 'max-height');

    await stage.draw(
      <CodeBlock
        key="bound"
        code={CODE}
        maxHeight="40px"
      />,
    );

    const { offsetHeight: bound } = one('.burni-code-block__body');

    expect(limit).toBe('none');
    expect(still).toBe(-1);
    expect(whole).toBeGreaterThan(40);
    expect(bound).toBe(40);

    await expect.poll(() => {
      return one('.burni-code-block__body').tabIndex;
    }).toBe(0);
  });

  it('captions a language it was told, and none otherwise', async () => {
    await stage.draw(<CodeBlock code={CODE} />);

    const none = all('.burni-code-block__language');

    await stage.draw(<CodeBlock code={CODE} language="ts" />);

    const caption = textOf('.burni-code-block__language');
    const { language } = one('.burni-code-block').dataset;

    expect(none).toHaveLength(0);
    expect(caption).toEqual(['ts']);
    expect(language).toBe('ts');
  });

  it('names its copy button as the caller words it', async () => {
    await stage.draw(
      <CodeBlock
        code={CODE}
        copyLabel="Copier"
        copiedLabel="Fait"
      />,
    );

    const button = one('.burni-code-block__head button');
    const before = button.getAttribute('aria-label') ?? button.textContent;

    expect(before).toContain('Copier');
  });

  it('draws a strip for a language, and lays its button over the code without one', async () => {
    await stage.draw(<CodeBlock code={CODE} language="ts" />);

    const { top: under } = one(LINE).getBoundingClientRect();
    const { bottom } = one('.burni-code-block__head').getBoundingClientRect();

    await stage.draw(<CodeBlock code={CODE} />);

    const [place] = styles('.burni-code-block__head', 'position');
    const { top: line } = one(LINE).getBoundingClientRect();
    const { top: well } = one('.burni-code-block').getBoundingClientRect();

    expect(under - bottom).toBeCloseTo(9, 0);
    expect(place).toBe('absolute');
    expect(line - well).toBeCloseTo(9, 0);
  });

  it.each([
    ['code-block', BLOCK],
    ['code-line', CODE_LINE],
    ['output-block', OUTPUT],
  ])('keeps the copy button of a %s quiet until the well is hovered or focused', async (name, node) => {
    const copy = name === 'code-block' ? '.burni-code-block__copy' : '.burni-code-line__copy';

    const seen = (): string | undefined => {
      return styles(copy, 'opacity')[0];
    };

    await stage.draw(node);

    const rest = seen();
    const names = setOut(copy);

    await userEvent.hover(one(copy).parentElement ?? document.body);
    await expect.poll(seen).toBe('1');
    await userEvent.unhover(document.body);
    await expect.poll(seen).toBe('0');
    await userEvent.tab();
    await expect.poll(seen).toBe('1');

    expect(rest).toBe('0');
    expect(names).toEqual(new Set(['opacity']));
  });

  it('insets its first line as a line of code and output do', async () => {
    await stage.draw(
      <>
        <CodeBlock code="pnpm build" />
        <CodeLine text="pnpm build" />
        <OutputBlock label="Output" text="pnpm build" />
      </>,
    );

    const heights = all('.burni-code-block, .burni-code-line')
      .map((well) => {
        return Math.round(well.getBoundingClientRect().height);
      });
    const paddings = new Set(styles('.burni-code-block__line, .burni-code-line__text', 'padding-left'));

    const distinct = new Set(heights);

    expect(distinct.size).toBe(1);
    expect(paddings).toEqual(new Set(['12px']));
  });
});
