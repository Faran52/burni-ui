import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  pushToast,
  toastStore,
  toastTone,
  toastType,
} from './toastUtils.ts';

describe('the toast vocabulary', () => {
  it('says warning to the machine where the kit says warn', () => {
    const machineType = toastType('warn');

    expect(machineType).toBe('warning');

    const tone = toastTone('warning');

    expect(tone).toBe('warn');
  });

  it('falls back to info for a type the kit has no tone for', () => {
    const tone = toastTone('loading');

    expect(tone).toBe('info');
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

  it('runs the request action when the button is pressed', () => {
    const store = toastStore('top-end', 3);
    const onAction = vi.fn();

    pushToast(store, {
      text: 'Archived',
      action: 'Undo',
      onAction,
    });

    const [created] = store.getVisibleToasts();

    created?.action?.onClick();

    expect(onAction).toHaveBeenCalledOnce();
  });

  it('gives a toast with no action no button', () => {
    const store = toastStore('top-end', 3);

    pushToast(store, { text: 'Archived' });

    const [created] = store.getVisibleToasts();

    expect(created?.action).toBeUndefined();
    expect(created?.type).toBe('info');
  });

  it('has every default filled in by the store, which is what the binding relies on', () => {
    const store = toastStore('top-end', 3);

    pushToast(store, { text: 'Archived' });

    const [created] = store.getVisibleToasts();

    expect(created?.id).toBeTruthy();

    expect(created).toMatchObject({
      type: 'info',
      duration: 4000,
      removeDelay: 300,
    });
  });

  it('keeps a duration of nought, which is a choice and not a missing value', () => {
    const store = toastStore('top-end', 3);

    pushToast(store, {
      text: 'Archived',
      duration: 0,
    });

    const [created] = store.getVisibleToasts();

    expect(created?.duration).toBe(0);
  });

  it('takes a press on an action nobody listens for', () => {
    const store = toastStore('top-end', 3);

    pushToast(store, {
      text: 'Archived',
      action: 'Undo',
    });

    const [created] = store.getVisibleToasts();

    expect(created?.action?.onClick).not.toThrow();
  });
});
