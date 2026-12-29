import { PinInput, type PinInputProps } from '@burni-ui/react';
import { type FC, useState } from 'react';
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

type OwnedProps = Partial<PinInputProps>;

const EMPTY: readonly string[] = [];

const TYPES = ['numeric', 'alphanumeric'] as const;
const EITHER = [false, true];
const COUNTS = [
  3,
  5,
  2,
];
const SHOWN = [false, true];

const STATES = [
  {},
  { readOnly: true },
  { disabled: true },
];
const VERDICTS = [{}, { error: 'Expired' }];

const stage = createStage();

const CELL = '.burni-pin-input__cell';
const FULL = [
  '1',
  '2',
  '3',
];

const Owned: FC<OwnedProps> = ({ value: first = EMPTY, ...props }) => {
  const [value, setValue] = useState(first);

  return (
    <form>
      <PinInput
        label="Code"
        name="code"
        count={3}
        value={value}
        onValueChange={setValue}
        {...props}
      />
    </form>
  );
};

let drawn = 0;

const draw = async (props: OwnedProps = {}): Promise<void> => {
  drawn += 1;
  await stage.draw(<Owned key={drawn} {...props} />);
};

const look = (property: string): string | undefined => {
  const [value] = styles(CELL, property);

  return value;
};

const settled = async (property: string): Promise<string | undefined> => {
  await expect.poll(() => {
    return one(CELL).getAnimations().length;
  }).toBe(0);

  return look(property);
};

// What moves in the character of each cell, its ring aside.
const settling = (): string[] => {
  const moving = all(CELL)
    .map((cell) => {
      const names = cell
        .getAnimations()
        .map((animation) => {
          return animation instanceof CSSTransition ? animation.transitionProperty : '';
        })
        .filter((name) => {
          return name === 'color' || name === 'font-size';
        });

      return names.join(' ');
    });

  return moving;
};

const cells = (): string[] => {
  const drawnCells = document.querySelectorAll<HTMLInputElement>(CELL);
  const typed = Array.from(drawnCells)
    .map((cell) => {
      return cell.value;
    });

  return typed;
};

const formOf = (): HTMLFormElement => {
  const form = document.querySelector('form');

  if (form === null) {
    throw new Error('No form is drawn.');
  }

  return form;
};

const posted = (): FormDataEntryValue | null => {
  const data = new FormData(formOf());

  return data.get('code');
};

describe('PinInput', () => {
  it('posts what it draws, and nothing while disabled', async () => {
    const posts: (FormDataEntryValue | null)[] = [];

    for (const props of STATES) {
      await draw({
        value: FULL,
        ...props,
      });

      const post = posted();

      posts.push(post);
    }

    expect(posts).toEqual([
      '123',
      '123',
      null,
    ]);
  });

  it('still posts what it draws after its form is reset, or its owner turns a digit down', async () => {
    await draw();
    await userEvent.click(one(CELL));
    await userEvent.keyboard('12');
    await expect.poll(posted).toBe('12');

    formOf().reset();

    const reset = cells();

    const lastPost = posted();

    expect(lastPost).toBe(reset.join(''));

    const onValueChange = vi.fn();

    await draw({ onValueChange });
    await userEvent.click(one(CELL));
    await userEvent.keyboard('7');

    expect(onValueChange).toHaveBeenCalledWith([
      '7',
      '',
      '',
    ]);

    await expect.poll(cells).toEqual([
      '',
      '',
      '',
    ]);

    const lastPost2 = posted();

    expect(lastPost2).toBe('');
  });

  it('offers a phone the keys its code is made of, one-time or not', async () => {
    const modes: (string | null)[] = [];

    for (const type of TYPES) {
      for (const otp of EITHER) {
        await draw({
          type,
          otp,
        });

        const mode = one(CELL).getAttribute('inputmode');

        modes.push(mode);
      }
    }

    expect(modes).toEqual([
      'numeric',
      'numeric',
      'text',
      'text',
    ]);
  });

  it('grows and shrinks with its count', async () => {
    const counts: number[] = [];

    for (const count of COUNTS) {
      await stage.draw(<Owned count={count} />);

      const { length } = all(CELL);

      counts.push(length);
    }

    expect(counts).toEqual([
      3,
      5,
      2,
    ]);
  });

  it('is a row of equal cells, a digit in the middle of each', async () => {
    await draw({
      value: FULL,
      hint: 'In your messages',
    });

    const boxes = all(CELL)
      .map((cell) => {
        return cell.getBoundingClientRect();
      });
    const [first, second] = boxes;
    const sizes = boxes
      .map(({
        width,
        height,
        top,
      }) => {
        const size = [
          width,
          height,
          top - (first?.top ?? 0),
        ];

        return size;
      });
    const hint = one('.burni-field__hint').getBoundingClientRect();
    const gap = (second?.left ?? 0) - (first?.right ?? 0);

    expect(sizes).toEqual([
      [
        34,
        40,
        0,
      ],
      [
        34,
        40,
        0,
      ],
      [
        34,
        40,
        0,
      ],
    ]);

    expect(gap).toBe(6);
    const last = hint.top - (first?.bottom ?? 0);

    expect(last).toBe(5);
    const finalTextAlign = look('text-align');

    expect(finalTextAlign).toBe('center');
    const finalBackgroundColor = look('background-color');

    expect(finalBackgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    const finalBorderTopLeftRadius = look('border-top-left-radius');

    expect(finalBorderTopLeftRadius).not.toBe('0px');
  });

  it('rings the cell it is in, and says it is wrong in its own colour, there too', async () => {
    const shadows: (string | undefined)[] = [];

    for (const props of VERDICTS) {
      await draw(props);

      const rest = await settled('box-shadow');

      await userEvent.click(one(CELL));

      const ring = await settled('box-shadow');

      shadows.push(rest, ring);
    }

    const shadowsSeen = new Set(shadows);

    expect(shadowsSeen.size).toBe(4);
    const finalOutlineStyle = look('outline-style');

    expect(finalOutlineStyle).toBe('none');
    const finalTransitionProperty = look('transition-property');

    expect(finalTransitionProperty).toBe('box-shadow, opacity, color, font-size');
  });

  it('is dim and out of reach of a pointer and the keyboard while disabled', async () => {
    await draw();

    const usual = look('opacity');

    await draw({ disabled: true });
    await userEvent.tab();

    expect(usual).toBe('1');
    const finalOpacity = look('opacity');

    expect(finalOpacity).toBe('0.5');
    const finalPointerEvents = look('pointer-events');

    expect(finalPointerEvents).toBe('none');
    expect(document.activeElement).toBe(document.body);
  });

  it('keeps its digits while read-only', async () => {
    await draw({
      value: FULL,
      readOnly: true,
    });

    await userEvent.click(one(CELL));
    await userEvent.keyboard('9{Backspace}{Delete}');

    const lastCells = cells();

    expect(lastCells).toEqual(FULL);
    const lastPost = posted();

    expect(lastPost).toBe('123');
  });

  it('hides its label from the eye alone', async () => {
    const widths: boolean[] = [];

    for (const hideLabel of SHOWN) {
      await draw({ hideLabel });

      const { width } = one('.burni-field__label').getBoundingClientRect();

      widths.push(width > 1);
    }

    expect(widths).toEqual([true, false]);
    expect(one('.burni-field__label').textContent).toBe('Code');
  });

  it('draws no hint and no error it was not given, and one class of its caller', async () => {
    await draw({ className: 'mine' });

    const notes = all('.burni-field__hint, .burni-field__error');
    const mine = all('.mine');

    expect(notes).toHaveLength(0);
    expect(mine).toHaveLength(1);
  });

  it('lets a character settle into its cell, and takes one away at once', async () => {
    await draw({ value: ['1'] });

    const opened = settling();

    await userEvent.click(all(CELL)[1] ?? document.body);
    await userEvent.keyboard('2');

    const filled = settling();

    await draw({ value: FULL });
    await userEvent.click(all(CELL)[2] ?? document.body);
    await userEvent.keyboard('{Backspace}');

    await expect.poll(cells).toEqual([
      '1',
      '2',
      '',
    ]);

    const emptied = settling();

    expect(opened).toEqual([
      '',
      '',
      '',
    ]);

    expect(filled).toEqual([
      '',
      'color font-size',
      '',
    ]);

    expect(emptied).toEqual([
      '',
      '',
      '',
    ]);
  });
});
