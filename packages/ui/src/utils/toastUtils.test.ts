import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  pushToast,
  toastPlacement,
  toastStore,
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
  it('keeps a store in the kit defaults and hands it a request in the machine vocabulary', () => {
    const store = toastStore('top-center', 3);

    pushToast(store, {
      text: 'Indexed 44 of 1,284',
      detail: '~/Projects/ai-manager',
      tone: 'warn',
      action: 'Undo',
    });

    const [created] = store.getVisibleToasts();

    expect(store.attrs.placement).toBe('top');
    expect(store.attrs.removeDelay).toBe(300);
    expect(created?.title).toBe('Indexed 44 of 1,284');
    expect(created?.description).toBe('~/Projects/ai-manager');
    expect(created?.type).toBe('warning');
    expect(created?.action?.label).toBe('Undo');
  });
});
