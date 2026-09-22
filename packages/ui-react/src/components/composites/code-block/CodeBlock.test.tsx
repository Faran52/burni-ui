import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { CodeBlock } from './CodeBlock.tsx';

describe('CodeBlock', () => {
  it('captions the language it was told, and draws no empty bar when it was told none', () => {
    const { container, rerender } = render(<CodeBlock code="const answer = 42;" language="ts" />);

    expect(screen.getByText('ts')).not.toBeNull();

    rerender(<CodeBlock code="const answer = 42;" />);

    expect(container.querySelector('.lnt-code-block__head')).toBeNull();
  });

  it('keeps the whitespace it was given', () => {
    const { container } = render(<CodeBlock code={'if (a) {\n  b();\n}'} />);

    expect(container.querySelector('code')?.textContent).toBe('if (a) {\n  b();\n}');
  });
});
