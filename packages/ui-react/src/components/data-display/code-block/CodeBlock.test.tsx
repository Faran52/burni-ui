import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { CodeBlock } from './CodeBlock.tsx';

const SOURCE = 'if (a) {\n  b();\n}';

const linesOf = (container: HTMLElement): (string | null)[] => {
  const texts = [...container.querySelectorAll('.burni-code-block__line')]
    .map((line) => {
      return line.textContent;
    });

  return texts;
};

describe('CodeBlock', () => {
  it('captions the language it was told', () => {
    render(<CodeBlock code="const answer = 42;" language="ts" />);

    const tsText = screen.getByText('ts');

    expect(tsText).not.toBeNull();
  });

  it('keeps the whitespace it was given, one line per line, and numbers none of it', () => {
    const { container } = render(
      <CodeBlock
        code={SOURCE}
        language="ts"
        lineNumbers
      />,
    );
    const texts = [...container.querySelectorAll('.burni-code-block__text')]
      .map((text) => {
        return text.textContent;
      });
    const numbers = container.querySelectorAll('.burni-code-block__number');

    const joinedTexts = texts.join('\n');

    expect(joinedTexts).toBe(SOURCE);
    expect(numbers).toHaveLength(3);
    expect(numbers[0]?.getAttribute('aria-hidden')).toBe('true');
  });

  it('copies the source, not what it drew', async () => {
    const user = userEvent.setup();

    render(
      <CodeBlock
        code={SOURCE}
        language="ts"
        lineNumbers
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Copy to clipboard' }));

    const copied = await navigator.clipboard.readText();

    expect(copied).toBe(SOURCE);
  });

  it('numbers its lines and signs the changed ones, and draws the code it is given next', () => {
    const highlighted = [1];
    const added = [2];
    const removed = [3];

    const { container, rerender } = render(
      <CodeBlock
        code={SOURCE}
        lineNumbers
        highlightLines={highlighted}
        addedLines={added}
        removedLines={removed}
      />,
    );

    const marked = linesOf(container);

    rerender(<CodeBlock code="last();" />);

    const plain = linesOf(container);
    const sign = container.querySelector('.burni-code-block__diff-sign');

    expect(marked).toEqual([
      '1if (a) {',
      '2+  b();',
      '3−}',
    ]);

    expect(plain).toEqual(['last();']);
    expect(sign).toBeNull();
  });

  it('leaves the line between two changes without a sign', () => {
    const added = [1, 3];
    const { container } = render(<CodeBlock code={SOURCE} addedLines={added} />);

    const lines = linesOf(container);

    expect(lines).toEqual([
      '+if (a) {',
      '  b();',
      '+}',
    ]);
  });
});
