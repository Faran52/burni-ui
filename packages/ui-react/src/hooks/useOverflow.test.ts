import { act, renderHook } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { useOverflow } from './useOverflow.ts';

const write = async (element: HTMLElement, text: string): Promise<void> => {
  await act(async () => {
    element
      .querySelector('b')
      ?.firstChild?.replaceWith(text);

    await Promise.resolve();
  });
};

const long = (element: HTMLElement): boolean => {
  return element.textContent.length > 5;
};

const short = (element: HTMLElement): boolean => {
  return !long(element);
};

const box = (): HTMLElement => {
  const element = document.createElement('div');

  element.innerHTML = '<p><b>Run</b></p>';

  return element;
};

describe('useOverflow', () => {
  it('looks again when a text deep inside it is typed in', async () => {
    const element = box();
    const ref = { current: element };
    const text = element.querySelector('b')?.firstChild;
    const { result } = renderHook(() => {
      return useOverflow(ref, long);
    });
    const before = result.current;

    await act(async () => {
      if (text instanceof Text) {
        text.data = 'Running';
      }

      await Promise.resolve();
    });

    expect(before).toBe(false);
    expect(result.current).toBe(true);
  });

  it('looks again when something deep inside it is drawn', async () => {
    const element = box();
    const ref = { current: element };
    const { result } = renderHook(() => {
      return useOverflow(ref, long);
    });

    await write(element, 'Running');

    expect(result.current).toBe(true);
  });

  it('looks the way it was last told to', async () => {
    const element = box();
    const ref = { current: element };
    const { result, rerender } = renderHook((overflows: typeof long) => {
      return useOverflow(ref, overflows);
    }, { initialProps: long });

    rerender(short);
    await write(element, 'Ran');

    expect(result.current).toBe(true);
  });
});
