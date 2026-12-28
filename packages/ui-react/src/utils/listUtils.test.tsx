import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { GroupLabel, highlight } from './listUtils.tsx';

describe('highlight', () => {
  it.each([
    [
      'the part that matched, in the case it was written',
      'Open Settings',
      'set',
      'Open <mark>Set</mark>tings',
    ],
    [
      'the first match only',
      'aXa',
      'a',
      '<mark>a</mark>Xa',
    ],
    [
      'nothing when nothing matched',
      'Open',
      'z',
      'Open',
    ],
    [
      'nothing when nothing was typed',
      'Open',
      '',
      'Open',
    ],
  ])('marks %s', (_, label, query, expected) => {
    const { container } = render(highlight(label, query));
    const drawn = container.innerHTML.replace(/<mark [^>]*>/, '<mark>');

    expect(drawn).toBe(expected);
  });
});

describe('GroupLabel', () => {
  it('is drawn without being one of the options', () => {
    render(<GroupLabel label="Recent" />);

    const role = screen.getByText('Recent').getAttribute('role');

    expect(role).toBe('presentation');
  });
});
