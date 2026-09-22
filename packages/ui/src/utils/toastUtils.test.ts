import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  toastPlacement,
  toastTone,
  toastType,
} from './toastUtils.ts';

describe('the toast vocabulary', () => {
  it('says warning to the machine where the kit says warn', () => {
    expect(toastType('warn')).toBe('warning');
    expect(toastTone('warning')).toBe('warn');
  });

  it('drops the suffix the machine does not use for a centred placement', () => {
    expect(toastPlacement('top-center')).toBe('top');
    expect(toastPlacement('top-end')).toBe('top-end');
  });

  it('falls back to info for a type the kit has no tone for', () => {
    expect(toastTone('loading')).toBe('info');
  });
});
