import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { CodeBlock } from './CodeBlock.tsx';

const SOURCE = 'if (a) {\n  b();\n}';

describe('CodeBlock', () => {
  it('captions the language it was told', () => {
    render(<CodeBlock code="const answer = 42;" language="ts" />);

    expect(screen.getByText('ts')).not.toBeNull();
  });

  it('keeps the whitespace it was given, one line per line, and numbers none of it', () => {
    const { container } = render(
      <CodeBlock
        code={SOURCE}
        language="ts"
        lineNumbers
      />,
    );
    const texts = [...container.querySelectorAll('.ljd-code-block__text')].map((text) => {
      return text.textContent;
    });
    const numbers = container.querySelectorAll('.ljd-code-block__number');

    expect(texts.join('\n')).toBe(SOURCE);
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

    expect(await navigator.clipboard.readText()).toBe(SOURCE);
  });
});
