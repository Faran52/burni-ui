import {
  Autocomplete,
  Material,
  Toggle,
  ToggleGroup,
  type ToggleGroupProps,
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

const ITEM = '.burni-toggle-group__item';
const ITEMS: ToggleGroupProps['items'] = [
  {
    value: 'a',
    label: 'Alpha',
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
const CHOSEN = ['a'];
const STATES = [false, true] as const;

const draw = async (props: Partial<ToggleGroupProps> = {}): Promise<void> => {
  await stage.draw(
    <form>
      <ToggleGroup
        label="Letters"
        items={ITEMS}
        value={CHOSEN}
        onValueChange={vi.fn()}
        {...props}
      />
    </form>,
  );
};

const posted = (): string => {
  const form = document.querySelector('form');

  if (form === null) {
    throw new Error('No form is drawn.');
  }

  const data = new FormData(form);

  const letters = data.getAll('letter');

  return letters
    .map(String)
    .join(' ');
};

describe('ToggleGroup', () => {
  it('lights what is pressed and dims what cannot be', async () => {
    await draw();

    await expect.poll(() => {
      return one(ITEM).getAnimations().length;
    }).toBe(0);

    const [pressed, plain] = styles(ITEM, 'background-color');
    const inks = new Set(styles(ITEM, 'color'));

    expect(pressed).not.toBe(plain);
    expect(inks.size).toBe(3);
  });

  it('rings a pressed item its own way on flat', async () => {
    await draw();

    const [glass] = styles(ITEM, 'box-shadow');

    await stage.draw(
      <Material key="flat" tier="flat">
        <ToggleGroup
          label="Letters"
          items={ITEMS}
          value={CHOSEN}
          onValueChange={vi.fn()}
        />
      </Material>,
    );

    const [flat] = styles(ITEM, 'box-shadow');

    expect(flat).not.toBe(glass);
  });

  it('lies in a row, or stands in a column', async () => {
    await draw();

    const row = new Set(all(ITEM)
      .map((item) => {
        return item.offsetTop;
      }));

    await draw({ orientation: 'vertical' });

    const column = new Set(all(ITEM)
      .map((item) => {
        return item.offsetTop;
      }));

    expect(row.size).toBe(1);
    expect(column.size).toBe(3);
  });

  it('posts what is chosen under its name, unseen, and nothing without one or while disabled', async () => {
    const posts: string[] = [];
    const cases: readonly Partial<ToggleGroupProps>[] = [
      {},
      { name: 'letter' },
      {
        name: 'letter',
        disabled: true,
      },
      {
        name: 'letter',
        form: 'elsewhere',
      },
    ];

    for (const props of cases) {
      await draw(props);

      const post = posted();

      posts.push(post);
    }

    const [display] = styles('input', 'display');

    expect(posts).toEqual([
      '',
      'a',
      '',
      '',
    ]);

    expect(display).toBe('none');
  });

  it('moves with the arrows and round the end, and lets go of a choice', async () => {
    const onValueChange = vi.fn();

    await draw({ onValueChange });
    await userEvent.click(one(ITEM));

    const { lastCall } = onValueChange.mock;

    await userEvent.keyboard('{ArrowLeft}');

    const wrapped = document.activeElement?.textContent;

    expect(lastCall).toEqual([[]]);
    expect(wrapped).toBe('Beta');
  });

  it('is a tab stop only while it holds something to press', async () => {
    const stops: boolean[] = [];
    const stopped = ITEMS
      .map((item) => {
        const off = {
          ...item,
          disabled: true,
        };

        return off;
      });

    const cases = [
      {},
      { disabled: true },
      { items: stopped },
    ];

    for (const props of cases) {
      await draw(props);
      await userEvent.click(document.body);
      await userEvent.tab();

      const group = one('.burni-toggle-group');
      const reached = group.contains(document.activeElement);

      stops.push(reached);
    }

    expect(stops).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('draws its hint and its error only when it has them', async () => {
    await draw();

    const bare = all('.burni-field__hint, .burni-field__error');

    await draw({
      hint: 'Any',
      error: 'Pick one',
    });

    const notes = all('.burni-field__hint, .burni-field__error')
      .map((note) => {
        return note.textContent;
      });

    expect(bare).toHaveLength(0);
    expect(notes).toEqual(['Any', 'Pick one']);
  });
});

describe('a disabled toggle', () => {
  it('posts nothing, like any other disabled control', async () => {
    const posts: string[] = [];

    for (const disabled of STATES) {
      await stage.draw(
        <form>
          <Toggle
            label="Keep"
            name="letter"
            value="a"
            pressed
            onPressedChange={vi.fn()}
            disabled={disabled}
          />
        </form>,
      );

      const post = posted();

      posts.push(post);
    }

    expect(posts).toEqual(['a', '']);
  });
});

describe('a disabled autocomplete', () => {
  it('posts nothing, like any other disabled control', async () => {
    const field = (disabled: boolean): Promise<void> => {
      return stage.draw(
        <form>
          <Autocomplete
            label="Letter"
            name="letter"
            options={[]}
            value="a"
            onValueChange={vi.fn()}
            disabled={disabled}
          />
        </form>,
      );
    };

    await field(false);

    const ready = posted();

    await field(true);

    const stopped = posted();

    expect(ready).toBe('a');
    expect(stopped).toBe('');
  });
});
