import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  dismissToast,
  pushToast,
  toastShelf,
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
    const shelf = toastShelf('top-center');

    pushToast(shelf, {
      text: 'Indexed 44 of 1,284',
      detail: '~/Projects/ai-manager',
      tone: 'warn',
      action: 'Undo',
    }, 3);

    const [created] = shelf.store.getVisibleToasts();

    expect(shelf.store.attrs.placement).toBe('top');
    expect(shelf.store.attrs.removeDelay).toBe(300);
    expect(created?.title).toBe('Indexed 44 of 1,284');
    expect(created?.description).toBe('~/Projects/ai-manager');
    expect(created?.type).toBe('warning');
    expect(created?.action?.label).toBe('Undo');
  });

  it('runs the request action when the button is pressed', () => {
    const shelf = toastShelf('top-end');
    const onAction = vi.fn();

    pushToast(shelf, {
      text: 'Archived',
      action: 'Undo',
      onAction,
    }, 3);

    const [created] = shelf.store.getVisibleToasts();

    created?.action?.onClick();

    expect(onAction).toHaveBeenCalledOnce();
  });

  it('gives a toast with no action no button', () => {
    const shelf = toastShelf('top-end');

    pushToast(shelf, { text: 'Archived' }, 3);

    const [created] = shelf.store.getVisibleToasts();

    expect(created?.action).toBeUndefined();
    expect(created?.type).toBe('info');
  });

  it('has every default filled in by the store, which is what the binding relies on', () => {
    const shelf = toastShelf('top-end');

    pushToast(shelf, { text: 'Archived' }, 3);

    const [created] = shelf.store.getVisibleToasts();

    expect(created?.id).toBeTruthy();

    expect(created).toMatchObject({
      type: 'info',
      duration: 4000,
      removeDelay: 300,
    });
  });

  it('keeps a duration of nought, which is a choice and not a missing value', () => {
    const shelf = toastShelf('top-end');

    pushToast(shelf, {
      text: 'Archived',
      duration: 0,
    }, 3);

    const [created] = shelf.store.getVisibleToasts();

    expect(created?.duration).toBe(0);
  });

  it('takes a press on an action nobody listens for', () => {
    const shelf = toastShelf('top-end');

    pushToast(shelf, {
      text: 'Archived',
      action: 'Undo',
    }, 3);

    const [created] = shelf.store.getVisibleToasts();

    expect(created?.action?.onClick).not.toThrow();
  });

  it('lets a drawn toast play its leave, and takes one nobody has seen straight out', () => {
    const shelf = toastShelf('top-end');

    pushToast(shelf, { text: 'Drawn' }, 3);

    const [drawn] = shelf.store.getVisibleToasts();

    drawn?.onStatusChange?.({ status: 'visible' });
    pushToast(shelf, { text: 'Unseen' }, 3);
    dismissToast(shelf);

    const left = shelf.store
      .getVisibleToasts()
      .map((held) => {
        return String(held.title);
      });

    expect(left).toEqual(['Drawn']);
  });

  it('counts only the toasts that are staying', () => {
    const shelf = toastShelf('top-end');
    const first = pushToast(shelf, { text: 'First' }, 2);

    pushToast(shelf, { text: 'Second' }, 2);

    const [second] = shelf.store.getVisibleToasts();

    second?.onStatusChange?.({ status: 'visible' });

    second?.onStatusChange?.({
      status: 'dismissing',
      src: 'user',
    });

    pushToast(shelf, { text: 'Third' }, 2);

    const kept = shelf.store.isVisible(first);

    expect(kept).toBe(true);
  });
});
