import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { ResizeHandle, type ResizeHandleProps } from './ResizeHandle.tsx';

const mount = (props: Partial<ResizeHandleProps> = {}): HTMLElement => {
  render(
    <ResizeHandle
      label="Resize the list"
      size={200}
      minSize={100}
      maxSize={300}
      onResize={vi.fn()}
      {...props}
    />,
  );

  return screen.getByRole('separator', { name: 'Resize the list' });
};

const read = (element: HTMLElement, names: readonly string[]): (string | null)[] => {
  return names
    .map((name) => {
      return element.getAttribute(name);
    });
};

describe('ResizeHandle', () => {
  it('says how large the pane is, between which sizes, in whole pixels', () => {
    const values = read(mount({ size: 200.4 }), [
      'aria-valuenow',
      'aria-valuemin',
      'aria-valuemax',
    ]);

    expect(values).toEqual([
      '200',
      '100',
      '300',
    ]);
  });

  it('keeps the size it says inside its limits', () => {
    const [value] = read(mount({ size: 900 }), ['aria-valuenow']);

    expect(value).toBe('300');
  });

  it.each([
    ['horizontal', 'vertical'],
    ['vertical', 'horizontal'],
  ] as const)('is a line across the way the panes go in a %s layout', (orientation, line) => {
    const [value] = read(mount({ orientation }), ['aria-orientation']);

    expect(value).toBe(line);
  });

  it('names the pane it sizes when the app says which it is', () => {
    const [value] = read(mount({ 'aria-controls': 'list' }), ['aria-controls']);

    expect(value).toBe('list');
  });

  it('takes neither the focus nor a key while it is disabled', async () => {
    const onResize = vi.fn();
    const user = userEvent.setup();
    const handle = mount({
      disabled: true,
      onResize,
    });

    await user.tab();
    fireEvent.keyDown(handle, { key: 'ArrowRight' });

    expect(onResize).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(document.body);
    expect(handle.dataset.disabled).toBe('');
  });

  it('leaves the other keys to the page', async () => {
    const onResize = vi.fn();
    const onPageKey = vi.fn();
    const user = userEvent.setup();

    mount({ onResize });

    const listen = (event: KeyboardEvent): void => {
      onPageKey(event.key, event.defaultPrevented);
    };

    document.addEventListener('keydown', listen);
    await user.tab();
    await user.keyboard('{ArrowUp}{ArrowRight}');
    document.removeEventListener('keydown', listen);

    expect(onPageKey.mock.calls).toEqual([
      ['Tab', false],
      ['ArrowUp', false],
      ['ArrowRight', true],
    ]);

    expect(onResize).toHaveBeenCalledOnce();
  });
});
