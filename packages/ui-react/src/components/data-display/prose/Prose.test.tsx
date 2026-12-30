import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Prose, proseElements } from './Prose.tsx';

const {
  h2: Heading,
  input: Check,
  pre: Pre,
} = proseElements;
const NODE = { type: 'element' };

describe('proseElements', () => {
  it('keeps what the parser says about an element, less its own record', () => {
    render(<Heading id="user-content-steps" node={NODE}>Steps</Heading>);

    const heading = screen.getByRole('heading', { level: 2, name: 'Steps' });

    const names = heading.getAttributeNames();

    expect(heading.id).toBe('user-content-steps');
    expect(names).not.toContain('node');
  });

  it('makes a fence a code block in its language, and one with none a plain one', () => {
    const { container } = render(
      <Prose>
        <Pre><code className="language-ts">{'const a = 1;\n'}</code></Pre>
        <Pre><code>{'plain\n'}</code></Pre>
      </Prose>,
    );
    const blocks = [...container.querySelectorAll<HTMLElement>('.burni-code-block')];
    const languages = blocks
      .map(({ dataset }) => {
        return dataset.language;
      });
    const lines = container.querySelectorAll('.burni-code-block__line');

    expect(languages).toEqual(['ts', undefined]);
    expect(lines).toHaveLength(2);
  });

  it('draws a fence that was already coloured as it came', () => {
    const { container } = render(<Pre><code><b>const</b></code></Pre>);

    const block = container.querySelector('.burni-code-block');
    const word = container.querySelector('pre b');

    expect(block).toBeNull();
    expect(word?.textContent).toBe('const');
  });

  it('draws a box outside a list without a name to point at', () => {
    render(<Check checked />);

    const box = screen.getByRole('checkbox');

    const names = box.getAttributeNames();

    expect(names).not.toContain('aria-labelledby');
  });
});
