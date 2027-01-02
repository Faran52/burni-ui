import {
  field,
  part,
  type StyleArg,
} from '@burni-ui/design';
import { Input } from '@components/inputs/input/Input.tsx';
import { Switch } from '@components/inputs/switch/Switch.tsx';
import { act, render } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import type { ReactElement } from 'react';

interface Notes {
  readonly hint?: string;
  readonly error?: string;
}

const wearing = (selector: string, style: StyleArg): boolean[] => {
  const names = part('', style).className
    .trim()
    .split(' ');
  const elements = [...document.querySelectorAll(selector)];

  return elements
    .map((element) => {
      return names
        .every((name) => {
          return element.classList.contains(name);
        });
    });
};

const named = (notes: Notes): ReactElement => {
  return (
    <Input
      label="Name"
      value=""
      onValueChange={vi.fn()}
      {...notes}
    />
  );
};

const frames = async (): Promise<void> => {
  await act(async () => {
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  });
};

describe('FieldNotes', () => {
  const motion = document.createElement('style');

  motion.textContent = '[data-scope="collapsible"] { animation-name: fold; }';

  beforeEach(() => {
    document.head.append(motion);
  });

  afterEach(() => {
    motion.remove();
  });

  it('says the last thing it said while it leaves', async () => {
    const { container, rerender } = render(named({ error: 'Too short' }));

    rerender(named({ error: 'Taken' }));
    rerender(named({}));
    await frames();

    const leaving = container.querySelector('.burni-field__slot > [aria-hidden]');

    expect(leaving?.textContent).toBe('Taken');
  });

  it('keeps the layout to itself only once it has gone', async () => {
    const { rerender } = render(named({ error: 'Too short' }));
    const shown = wearing('.burni-field__fold', field.noteGone);

    rerender(named({}));
    await frames();

    const leaving = wearing('.burni-field__fold', field.noteGone);

    expect(shown).toEqual([true, false]);
    expect(leaving).toEqual([true, false]);
  });

  it('holds an error to the bottom of its place, and not one on the line of a name', () => {
    const { unmount } = render(named({ hint: 'As on your card', error: 'Too short' }));
    const under = wearing('.burni-field__slot', field.noteEnd);

    unmount();

    render(
      <Switch
        label="Alerts"
        checked
        onCheckedChange={vi.fn()}
        error="Not allowed"
      />,
    );

    const beside = wearing('.burni-field__slot', field.noteEnd);

    expect(under).toEqual([false, true]);
    expect(beside).toEqual([false, false]);
  });
});
