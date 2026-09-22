import { render } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { CodeLine } from './CodeLine.tsx';

describe('CodeLine', () => {
  it('keeps the whitespace it was given, which is the whole point of preformatting it', () => {
    const { container } = render(<CodeLine text={'  first\n  second\n'} />);

    expect(container.firstElementChild?.textContent).toBe('  first\n  second\n');
  });
});
