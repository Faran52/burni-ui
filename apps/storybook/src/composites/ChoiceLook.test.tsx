import {
  Autocomplete,
  type ListOption,
  Material,
  NativeSelect,
  Select,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import { finishAll, slowLeaving } from '../utils/holdUtils.ts';
import {
  all,
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

interface ChoiceProps {
  readonly options?: readonly ListOption[];
  readonly value?: string | null;
  readonly onValueChange?: (value: string | null) => void;
  readonly size?: 'sm' | 'md';
  readonly disabled?: boolean;
  readonly hint?: string;
  readonly error?: string;
  readonly async?: boolean;
}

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

const PLAIN: readonly ListOption[] = [
  {
    value: 'a',
    label: 'Alpha',
  },
  {
    value: 'b',
    label: 'Beta',
  },
];

const many = Array.from({ length: 200 }, (_, index) => {
  const option: ListOption = {
    value: String(index),
    label: `n${String(index)}`,
  };

  return option;
});

const KINDS = [
  {
    kind: 'Select',
    Choice: (props: ChoiceProps) => {
      return (
        <Select
          label="Letter"
          options={OPTIONS}
          value={null}
          onValueChange={vi.fn()}
          {...props}
        />
      );
    },
    root: '.burni-select',
    control: '.burni-select__control',
    mark: '.burni-select__mark',
  },
  {
    kind: 'Autocomplete',
    Choice: (props: ChoiceProps) => {
      return (
        <Autocomplete
          label="Letter"
          options={OPTIONS}
          value={null}
          onValueChange={vi.fn()}
          {...props}
        />
      );
    },
    root: '.burni-autocomplete',
    control: '.burni-input',
    mark: '.burni-autocomplete__toggle',
  },
];

const stage = createStage();

const open = async (selector: string): Promise<void> => {
  await userEvent.click(one(selector));

  await expect.poll(() => {
    return styles('.burni-listbox', 'display');
  }).toEqual(['block']);
};

describe.each(KINDS)('$kind', ({
  Choice,
  root,
  control,
  mark,
}) => {
  const press = root === '.burni-select' ? control : mark;

  it('is the size it is told to be, and medium when it is not', async () => {
    await stage.draw(<Choice size="sm" />);

    const small = one(control).offsetHeight;

    const flag = all('[data-size="sm"]');

    expect(flag).toHaveLength(1);

    await stage.draw(<Choice size="md" />);

    const medium = one(control).offsetHeight;

    await stage.draw(<Choice />);

    const untold = one(control).offsetHeight;
    const inset = styles(control, 'padding-left');

    expect(small).toBe(28);
    expect(medium).toBe(36);
    expect(untold).toBe(36);
    expect(inset).toEqual(['11px']);
  });

  it('is dimmed only while disabled', async () => {
    await stage.draw(<Choice />);

    const ready = styles(control, 'opacity');

    await stage.draw(<Choice disabled />);
    await still(control);

    const disabled = styles(control, 'opacity');

    expect(ready).toEqual(['1']);
    expect(disabled).toEqual(['0.5']);
  });

  it('is edged and says why when it holds an error, in place of its hint', async () => {
    await stage.draw(<Choice hint="Pick one" />);

    const [calm] = styles(control, 'box-shadow');
    const hinted = one(root).textContent;
    const calmMarks = all('[data-invalid]').length;

    expect(hinted).toContain('Pick one');
    expect(calmMarks).toBe(0);

    await stage.draw(<Choice hint="Pick one" error="Nothing picked" />);

    await expect.poll(() => {
      return styles(control, 'box-shadow')[0];
    }).not.toBe(calm);

    const failed = one(root).textContent;
    const marks = all('[data-invalid]').length;

    expect(failed).toContain('Nothing picked');
    expect(marks).toBeGreaterThan(0);

    await stage.draw(<Choice />);

    const bare = one(root);
    const describing = bare.querySelectorAll(':scope > span:empty');

    expect(describing).toHaveLength(0);
  });

  it('turns its mark over while its list is open, and takes the list away after', async () => {
    slowLeaving();
    await stage.draw(<Choice />);

    const shut = styles('.burni-listbox', 'display');
    const [rest] = styles(mark, 'rotate');

    expect(shut).toEqual(['none']);
    expect(rest).toBe('0deg');

    await open(press);

    await expect.poll(() => {
      return styles(mark, 'rotate');
    }).toEqual(['180deg']);

    const flagged = one(root).hasAttribute('data-open');

    expect(flagged).toBe(true);

    await userEvent.keyboard('{Escape}');

    // It leaves rather than vanishing: still drawn, on its way out.
    const leaving = styles('.burni-listbox', 'display');

    expect(leaving).toEqual(['block']);

    finishAll('.burni-listbox');

    await expect.poll(() => {
      return styles('.burni-listbox', 'display');
    }).toEqual(['none']);

    const flaggedAfter = one(root).hasAttribute('data-open');

    expect(flaggedAfter).toBe(false);
  });

  it('draws what each option carries, and one height for all when any has a detail', async () => {
    await stage.draw(<Choice />);
    await open(press);

    const heights = all('.burni-option')
      .map((row) => {
        return row.offsetHeight;
      });
    const alike = heights
      .filter((height) => {
        return height === heights[0];
      });
    const icons = all('.burni-option__icon').length;
    const hints = all('.burni-option__hint').length;
    const details = all('.burni-option__detail')
      .map((detail) => {
        const hidden = detail.getAttribute('aria-hidden');

        return `${detail.textContent.trim()} ${String(hidden)}`;
      });
    const dimmed = styles('.burni-option', 'opacity');
    const disabled = all('.burni-option')
      .map((row) => {
        return row.getAttribute('aria-disabled');
      });

    expect(heights).toHaveLength(3);
    expect(alike).toEqual(heights);
    expect(icons).toBe(1);
    expect(hints).toBe(0);

    expect(details).toEqual([
      'The first null',
      ' true',
      ' true',
    ]);

    expect(dimmed).toEqual([
      '1',
      '1',
      '0.45',
    ]);

    expect(disabled[2]).toBe('true');

    await stage.draw(<Choice options={PLAIN} />);

    const plain = all('.burni-option__detail').length;

    expect(plain).toBe(0);
  });

  it('gives a windowed list a floor, since its rows cannot push it wider', async () => {
    stage.host().style.width = '100px';
    await stage.draw(<Choice options={many.slice(0, 2)} />);
    await open(press);

    const [plain] = styles('.burni-listbox', 'min-width');

    await userEvent.keyboard('{Escape}');

    await stage.draw(
      <Choice
        key="windowed"
        options={many}
        async
      />,
    );

    await open(press);

    await expect.poll(() => {
      return one('.burni-listbox').offsetWidth;
    }).toBeGreaterThanOrEqual(224);

    const [floor] = styles('.burni-listbox', 'min-width');
    const drawn = all('.burni-option').length;

    expect(floor).not.toBe(plain);
    expect(drawn).toBeGreaterThan(5);
    expect(drawn).toBeLessThan(60);
  });

  it('draws its list on the material it stands on', async () => {
    await stage.draw(<Choice />);

    const [glass] = styles('.burni-listbox', 'background-color');

    await stage.draw(
      <Material key="flat" tier="flat">
        <Choice />
      </Material>,
    );

    const [flat] = styles('.burni-listbox', 'background-color');
    const [blur] = styles('.burni-listbox', 'backdrop-filter');

    expect(flat).not.toBe(glass);
    expect(blur).toBe('none');
  });

  it('closes on a choice, and submits no form it sits in', async () => {
    const onSubmit = vi.fn();
    const onValueChange = vi.fn();

    await stage.draw(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <Choice options={PLAIN} onValueChange={onValueChange} />
      </form>,
    );

    await open(press);

    const [, second] = all('.burni-option');

    await userEvent.click(second ?? document.body);

    await expect.poll(() => {
      return styles('.burni-listbox', 'display');
    }).toEqual(['none']);

    expect(onValueChange).toHaveBeenCalledWith('b');
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

const NOTES = [{ hint: 'Any one of these' }, { error: 'Pick one of these' }] as const;

describe('a note under a select', () => {
  it.each([Select, NativeSelect])('sits below the control, which keeps its mark in its middle', async (Field) => {
    const middle = (element: HTMLElement): number => {
      const { top, height } = element.getBoundingClientRect();

      return top + (height / 2);
    };

    for (const note of NOTES) {
      await stage.draw(
        <Field
          label="Letter"
          options={PLAIN}
          value="a"
          onValueChange={vi.fn()}
          {...note}
        />,
      );

      const control = one('.burni-select__control');
      const box = control.getBoundingClientRect();
      const text = one('.burni-field__hint, .burni-field__error').getBoundingClientRect();
      const mark = one('.burni-select__mark');
      const drift = Math.abs(middle(mark) - middle(control));

      expect(text.top - box.bottom).toBe(5);
      expect(text.left).toBe(box.left);
      expect(drift).toBeLessThan(1);
    }
  });
});

describe('Select', () => {
  it('wears one ring while its list is open, however it was opened', async () => {
    await stage.draw(
      <Select
        label="Letter"
        options={PLAIN}
        value={null}
        onValueChange={vi.fn()}
      />,
    );

    const [rest] = styles('.burni-select__control', 'box-shadow');

    await open('.burni-select__control');

    await expect.poll(() => {
      return styles('.burni-select__control', 'box-shadow')[0];
    }).not.toBe(rest);
  });

  it('labels each group once, above its first option', async () => {
    const grouped = PLAIN
      .map((option) => {
        const inGroup: ListOption = {
          ...option,
          group: 'Greek',
        };

        return inGroup;
      });

    await stage.draw(
      <Select
        label="Letter"
        options={grouped}
        value={null}
        onValueChange={vi.fn()}
      />,
    );

    await open('.burni-select__control');

    const text = one('.burni-listbox').textContent;

    expect(text).toBe('GreekAlphaBeta');
  });

  it('stacks the rows of a windowed list by the height they really have', async () => {
    const tall = many
      .map((option) => {
        const detailed: ListOption = {
          ...option,
          detail: 'More about it',
        };

        return detailed;
      });

    await stage.draw(
      <Select
        label="Letter"
        options={tall}
        value={null}
        onValueChange={vi.fn()}
        async
      />,
    );

    await open('.burni-select__control');

    await expect.poll(() => {
      const [first, second] = all('.burni-listbox__row');

      return first !== undefined && second !== undefined
        && Math.abs(second.getBoundingClientRect().top - first.getBoundingClientRect().bottom) < 1;
    }).toBe(true);
  });

  it('reads quieter until something is chosen', async () => {
    const drawSelect = async (value: string | null): Promise<string | undefined> => {
      await stage.draw(
        <Select
          label="Letter"
          options={PLAIN}
          value={value}
          onValueChange={vi.fn()}
          placeholder="Any"
        />,
      );

      return styles('.burni-select__value', 'color')[0];
    };

    const quiet = await drawSelect(null);
    const waiting = one('.burni-select__value').textContent;
    const marked = one('.burni-select__control').hasAttribute('data-placeholder');
    const loud = await drawSelect('b');
    const chosen = one('.burni-select__value').textContent;
    const markedAfter = one('.burni-select__control').hasAttribute('data-placeholder');

    const [ink] = styles('.burni-select__control', 'color');

    expect(loud).toBe(ink);
    expect(quiet).not.toBe(loud);
    expect([waiting, marked]).toEqual(['Any', true]);
    expect([chosen, markedAfter]).toEqual(['Beta', false]);
  });

  it('keeps one width whatever is chosen, unless its list is too long to hold', async () => {
    await stage.draw(
      <Select
        label="Letter"
        options={PLAIN}
        value={null}
        onValueChange={vi.fn()}
      />,
    );

    const ghosts = all('.burni-select__ghost');
    const heard = ghosts
      .filter((ghost) => {
        return ghost.getAttribute('aria-hidden') !== 'true';
      });

    // The placeholder holds its width too.
    expect(ghosts).toHaveLength(3);
    expect(heard).toEqual([]);

    await stage.draw(
      <Select
        label="Letter"
        options={PLAIN}
        value={null}
        onValueChange={vi.fn()}
        async
      />,
    );

    const none = all('.burni-select__ghost');

    expect(none).toEqual([]);
  });

  it('draws no loading row once it has loaded', async () => {
    await stage.draw(
      <Select
        label="Letter"
        options={PLAIN}
        value={null}
        onValueChange={vi.fn()}
      />,
    );

    const busy = all('.burni-listbox__loading');

    expect(busy).toHaveLength(0);
  });

  it('says it is loading in place of its options', async () => {
    await stage.draw(
      <Select
        label="Letter"
        options={PLAIN}
        value={null}
        onValueChange={vi.fn()}
        loading="Fetching"
      />,
    );

    await open('.burni-select__control');

    const text = one('.burni-listbox').textContent;

    expect(text).toBe('Fetching');
  });

  it('stops at the last option, where an autocomplete goes round', async () => {
    await stage.draw(
      <Select
        label="Letter"
        options={PLAIN}
        value={null}
        onValueChange={vi.fn()}
      />,
    );

    await open('.burni-select__control');
    await userEvent.keyboard('{End}{ArrowDown}');

    const held = one('.burni-option[data-highlighted]').textContent;

    expect(held).toBe('Beta');

    await stage.draw(
      <Autocomplete
        label="Letter"
        options={PLAIN}
        value={null}
        onValueChange={vi.fn()}
      />,
    );

    await userEvent.click(one('input'));
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');

    await expect.poll(() => {
      return one('.burni-option[data-highlighted]').textContent;
    }).toBe('Alpha');
  });
});

describe('Autocomplete', () => {
  it('chooses a new entry from the keyboard, on a row as tall as the rest', async () => {
    const onValueChange = vi.fn();

    await stage.draw(
      <Autocomplete
        label="Letter"
        options={OPTIONS}
        value={null}
        onValueChange={onValueChange}
        allowCustom
      />,
    );

    await userEvent.click(one('input'));
    await userEvent.keyboard('Omega');

    await expect.poll(() => {
      return all('.burni-option').length;
    }).toBe(4);

    const heights = all('.burni-option')
      .map((row) => {
        return row.offsetHeight;
      });

    expect(heights[3]).toBe(heights[0]);

    await userEvent.keyboard('{ArrowUp}{Enter}');

    expect(onValueChange).toHaveBeenLastCalledWith('Omega');
  });

  it('names its toggle, and lets go of its form when it leaves', async () => {
    const onValueChange = vi.fn();

    const drawForm = async (held: boolean): Promise<void> => {
      await stage.draw(
        <form>
          {held && (
            <Autocomplete
              label="Letter"
              options={PLAIN}
              value="a"
              onValueChange={onValueChange}
            />
          )}
        </form>,
      );
    };

    await drawForm(true);

    const name = one('.burni-autocomplete__toggle').getAttribute('aria-label');

    await drawForm(false);
    document.forms[0]?.reset();

    expect(name).toBe('Show options');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('opens for what is typed, not for a click in it, and marks what matched', async () => {
    await stage.draw(
      <Autocomplete
        label="Letter"
        options={PLAIN}
        value={null}
        onValueChange={vi.fn()}
      />,
    );

    await userEvent.click(one('input'));

    const clicked = styles('.burni-listbox', 'display');

    expect(clicked).toEqual(['none']);

    await userEvent.keyboard('et');

    await expect.poll(() => {
      return styles('.burni-listbox', 'display');
    }).toEqual(['block']);

    const matched = all('.burni-option mark')
      .map((mark) => {
        return mark.textContent;
      });

    expect(matched).toEqual(['et']);
  });

  it('spins in place of its toggle while it searches, and says so in the list', async () => {
    await stage.draw(
      <Autocomplete
        label="Letter"
        options={PLAIN}
        value={null}
        onValueChange={vi.fn()}
        loading
      />,
    );

    const toggles = all('.burni-autocomplete__toggle');
    const spinner = one('.burni-input .burni-spinner');

    expect(toggles).toEqual([]);
    expect(spinner).toBeVisible();

    await userEvent.click(one('input'));
    await userEvent.keyboard('a');

    await expect.poll(() => {
      return one('.burni-listbox').textContent;
    }).toBe('Searching');

    const listSpinners = all('.burni-listbox .burni-spinner').length;

    expect(listSpinners).toBe(1);
  });

  it('shows its label unless told to hide it', async () => {
    await stage.draw(
      <Autocomplete
        label="Letter"
        options={PLAIN}
        value={null}
        onValueChange={vi.fn()}
      />,
    );

    const shown = one('label').offsetHeight;

    await stage.draw(
      <Autocomplete
        label="Letter"
        options={PLAIN}
        value={null}
        onValueChange={vi.fn()}
        hideLabel
      />,
    );

    const hidden = one('label').offsetHeight;

    expect(shown).toBeGreaterThan(5);
    expect(hidden).toBeLessThanOrEqual(1);
  });

  it('posts nothing until something is chosen, and shows no second input', async () => {
    const post = (): unknown => {
      return new FormData(one('form') instanceof HTMLFormElement ? document.forms[0] : undefined).get('letter');
    };

    const drawForm = async (value: string | null): Promise<void> => {
      await stage.draw(
        <form>
          <Autocomplete
            label="Letter"
            name="letter"
            options={PLAIN}
            value={value}
            onValueChange={vi.fn()}
          />
        </form>,
      );
    };

    await drawForm(null);

    const empty = post();

    await drawForm('b');

    const chosen = post();
    const visible = all('input')
      .filter((input) => {
        return input.offsetHeight > 0;
      });

    expect(empty).toBeNull();
    expect(chosen).toBe('b');
    expect(visible).toHaveLength(1);
  });

  it('offers a new entry quieter than a match, only when allowed and only when it is new', async () => {
    const type = async (allowCustom: boolean, text: string): Promise<string[]> => {
      await stage.draw(
        <Autocomplete
          key={`${String(allowCustom)} ${text}`}
          label="Letter"
          options={PLAIN}
          value={null}
          onValueChange={vi.fn()}
          allowCustom={allowCustom}
        />,
      );

      await userEvent.click(one('input'));
      await userEvent.keyboard(text);

      await expect.poll(() => {
        return styles('.burni-listbox', 'display');
      }).toEqual(['block']);

      return all('.burni-option')
        .map((row) => {
          return row.textContent;
        });
    };

    const refused = await type(false, 'Omega');

    expect(refused).toEqual(['Alpha', 'Beta']);

    const known = await type(true, 'beta');

    expect(known).toEqual(['Alpha', 'Beta']);

    const offered = await type(true, 'Omega');
    const colors = styles('.burni-option', 'color');
    const match = colors.at(0);
    const create = colors.at(-1);

    expect(offered).toEqual([
      'Alpha',
      'Beta',
      'Add Omega',
    ]);

    expect(create).not.toBe(match);
  });

  it('says there is nothing only when there is nothing, not even a new entry', async () => {
    const drawEmpty = async (options: readonly ListOption[]): Promise<number> => {
      await stage.draw(
        <Autocomplete
          label="Letter"
          options={options}
          value={null}
          onValueChange={vi.fn()}
          allowCustom
        />,
      );

      return all('.burni-listbox__empty').length;
    };

    const some = await drawEmpty(PLAIN);
    const none = await drawEmpty([]);

    await userEvent.click(one('input'));
    await userEvent.keyboard('Omega');

    await expect.poll(() => {
      return all('.burni-listbox__empty').length;
    }).toBe(0);

    expect(some).toBe(0);
    expect(none).toBe(1);
  });
});
