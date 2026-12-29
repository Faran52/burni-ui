import {
  Listbox,
  type ListboxProps,
  type ListOption,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const ROW = '.burni-option';
const CHOSEN = ['a'];
const OPTIONS: readonly ListOption[] = [
  {
    value: 'a',
    label: 'Alpha',
    detail: 'The first',
    icon: <svg width={14} height={14} />,
  },
  {
    value: 'b',
    label: 'Beta',
  },
  {
    value: 'c',
    label: 'Gamma',
    disabled: true,
  },
];

const draw = async (props: Partial<ListboxProps> = {}): Promise<void> => {
  await stage.draw(
    <Listbox
      label="Letters"
      options={OPTIONS}
      value={CHOSEN}
      onValueChange={vi.fn()}
      {...props}
    />,
  );
};

describe('Listbox', () => {
  it('draws its rows at one height, with only what each carries', async () => {
    await draw();

    const heights = new Set(all(ROW)
      .map((row) => {
        return row.offsetHeight;
      }));
    const icons = all('.burni-option__icon');
    const ticks = styles('.burni-option__state', 'visibility');
    const opacities = styles(ROW, 'opacity');

    expect(heights.size).toBe(1);
    expect(icons).toHaveLength(1);

    expect(ticks).toEqual([
      'visible',
      'hidden',
      'hidden',
    ]);

    expect(opacities).toEqual([
      '1',
      '1',
      '0.45',
    ]);
  });

  it('shows its label unless told to keep it for a reader', async () => {
    await draw();

    const { offsetWidth: drawn } = one('.burni-listbox__label');

    await draw({ hideLabel: true });

    const { offsetWidth: hidden } = one('.burni-listbox__label');

    expect(drawn).toBeGreaterThan(1);
    expect(hidden).toBe(1);
  });

  it('dims as a whole when disabled', async () => {
    await draw();

    const [ready] = styles('.burni-listbox__content', 'opacity');

    await draw({ disabled: true });

    const [dim] = styles('.burni-listbox__content', 'opacity');

    expect([ready, dim]).toEqual(['1', '0.55']);
  });

  it('heads a group once, and nothing that has none', async () => {
    const grouped = OPTIONS
      .map((option, index) => {
        const next: ListOption = index === 0
          ? option
          : {
              ...option,
              group: 'Rest',
            };

        return next;
      });

    await draw({ options: grouped });

    const heads = all('.burni-optgroup__label')
      .map((head) => {
        return head.textContent;
      });

    expect(heads).toEqual(['Rest']);
  });

  it('chooses on a press or Enter, not on the way past, and finds a row by its letter', async () => {
    const onValueChange = vi.fn();
    const onSelect = vi.fn();
    const onHighlightChange = vi.fn();

    await draw({
      onValueChange,
      onSelect,
      onHighlightChange,
    });

    const lit = (): string | undefined => {
      return all(`${ROW}[data-highlighted] .burni-option__label`)[0]?.textContent;
    };

    // Zag reports a row under the pointer, once the pointer is what is in use, but marks only the keyboard's.
    await userEvent.click(one(ROW));
    await userEvent.hover(all(ROW)[1] ?? one(ROW));

    await expect.poll(() => {
      return onHighlightChange.mock.lastCall;
    }).toEqual(['b']);

    one('.burni-listbox__content').focus();
    await userEvent.keyboard('a');
    await expect.poll(lit).toBe('Alpha');

    const early = onValueChange.mock.calls.length;

    // Down again from the last row it can reach, which stays put rather than going round.
    await userEvent.keyboard('{ArrowDown}');
    await expect.poll(lit).toBe('Beta');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');

    expect(early).toBe(0);
    expect(onValueChange).toHaveBeenLastCalledWith(['b']);
    expect(onSelect).toHaveBeenLastCalledWith('b');
  });
});
