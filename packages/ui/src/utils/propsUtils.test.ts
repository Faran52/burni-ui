import {
  describe,
  expect,
  it,
} from 'vitest';

import { passthrough } from './propsUtils.ts';

describe('passthrough', () => {
  it('keeps the id, data and aria attributes', () => {
    const rest = {
      'id': 'runs',
      'data-testid': 'table',
      'aria-label': 'Runs',
    };
    const kept = passthrough(rest);

    expect(kept).toStrictEqual(rest);
  });

  it('drops a handler a JavaScript caller slipped past the types', () => {
    const rest = {
      'data-testid': 'table',
      'onKeyDown': 'steal the keyboard',
      'aria-hidden': undefined,
    };
    const kept = passthrough(rest);

    expect(kept).toStrictEqual({ 'data-testid': 'table' });
  });
});
