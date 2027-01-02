import { act, renderHook } from '@testing-library/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useTabStop } from './useTabStop.ts';

const wrap = (markup: string) => {
  const wrapper = document.createElement('span');

  wrapper.innerHTML = markup;

  const view = renderHook(useTabStop, { initialProps: { current: wrapper } });
  const wrapped = {
    wrapper,
    view,
  };

  return wrapped;
};

describe('useTabStop', () => {
  it('asks for no stop before there is an element to look in', () => {
    const { result } = renderHook(() => {
      return useTabStop({ current: null });
    });

    expect(result.current).toBeUndefined();
  });

  it('counts a link, and not one taken out of the tab order', () => {
    const wrapper = document.createElement('span');

    wrapper.innerHTML = '<a href="/runs">Runs</a>';

    const linked = renderHook(() => {
      return useTabStop({ current: wrapper });
    });

    expect(linked.result.current).toBeUndefined();

    wrapper.innerHTML = '<a href="/runs" tabindex="-1">Runs</a>';

    const unlinked = renderHook(() => {
      return useTabStop({ current: wrapper });
    });

    expect(unlinked.result.current).toBe(0);
  });

  it.each([
    [
      'a link is given somewhere to go',
      '<a>Runs</a>',
      'href',
      '/runs',
    ],
    [
      'an element joins the tab order',
      '<b tabindex="-1">Runs</b>',
      'tabindex',
      '0',
    ],
    [
      'a text can be written in',
      '<p>Runs</p>',
      'contenteditable',
      'true',
    ],
  ])('takes its stop away once %s', async (_, markup, attribute, value) => {
    const { wrapper, view } = wrap(markup);
    const before = view.result.current;

    await act(async () => {
      wrapper.firstElementChild?.setAttribute(attribute, value);
      await Promise.resolve();
    });

    expect(before).toBe(0);
    expect(view.result.current).toBeUndefined();
  });

  it('takes its stop away once a button is drawn in it', async () => {
    const { wrapper, view } = wrap('');
    const before = view.result.current;

    await act(async () => {
      wrapper.append(document.createElement('button'));
      await Promise.resolve();
    });

    expect(before).toBe(0);
    expect(view.result.current).toBeUndefined();
  });

  it('looks in another element once it is handed one', () => {
    const { view } = wrap('<button>Run</button>');
    const before = view.result.current;

    view.rerender({ current: document.createElement('span') });

    expect(before).toBeUndefined();
    expect(view.result.current).toBe(0);
  });

  it('stops looking when it goes away', () => {
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
    const { view } = wrap('');
    const early = disconnect.mock.calls.length;

    view.unmount();

    expect(early).toBe(0);
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
