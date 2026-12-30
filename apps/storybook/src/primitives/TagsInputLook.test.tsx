import { TagsInput, type TagsInputProps } from '@burni-ui/react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import { holdHalfway } from '../utils/holdUtils.ts';
import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const SHELL = '.burni-field__shell';
const BODY = '.burni-tags-input__tag-body';
const TEXT = '.burni-tags-input__tag-text';
const EDIT = '.burni-tags-input__tag-control';
const REMOVE = '.burni-tags-input__tag-remove';
const CLEAR = '.burni-tags-input__clear';
const DISC = '.burni-tags-input__clear-disc';
const TAG = '.burni-tags-input__tag';
const CONTROL = '.burni-tags-input__control';
const NOTES = '.burni-field__hint, .burni-field__error';
const WINDOW = {
  height: '50px',
  overflow: 'auto',
};
const ABOVE = { height: '3000px' };
const SIZES = ['sm', 'md'] as const;
const LOCKED = [{ readOnly: true }, { disabled: true }] as const;

const TAGS = ['react'];

let drawn = 0;

const draw = async (props: Partial<TagsInputProps> = {}): Promise<void> => {
  drawn += 1;

  await stage.draw(
    <TagsInput
      key={drawn}
      label="Topics"
      value={TAGS}
      onValueChange={vi.fn()}
      {...props}
    />,
  );
};

// The same field throughout, handed another value.
const hand = async (value: readonly string[]): Promise<void> => {
  await stage.draw(
    <TagsInput
      label="Topics"
      value={value}
      onValueChange={vi.fn()}
    />,
  );
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('TagsInput', () => {
  it('pads a tag evenly once there is no button at its end', async () => {
    await draw();

    const paddings = [
      ...styles(BODY, 'padding-left'),
      ...styles(BODY, 'padding-right'),
    ];

    for (const locked of LOCKED) {
      await draw(locked);

      paddings.push(...styles(BODY, 'padding-right'));
    }

    expect(paddings).toEqual([
      '7px',
      '3px',
      '7px',
      '7px',
    ]);
  });

  it('draws its hint and its error only when it has them', async () => {
    await draw();

    const bare = all(NOTES);

    await draw({
      hint: 'Up to five',
      error: 'Add one',
    });

    const text = all(NOTES)
      .map((note) => {
        return note.textContent;
      });

    expect(bare).toHaveLength(0);
    expect(text).toEqual(['Up to five', 'Add one']);
  });

  it('takes the input a browser points at along with it in a box that scrolls', async () => {
    await stage.draw(
      <div className="scroller" style={WINDOW}>
        <div style={ABOVE} />
        <TagsInput
          label="Topics"
          value={[]}
          onValueChange={vi.fn()}
          required
        />
      </div>,
    );

    one('.scroller').scrollTop = 3000;

    const field = one('.burni-field').getBoundingClientRect();
    const { top } = one('.burni-tags-input__input').getBoundingClientRect();

    const drift = Math.abs(top - field.top);

    expect(drift).toBeLessThanOrEqual(1);
  });

  it('has two sizes, and grows by whole rows of tags inside its padding', async () => {
    const heights: number[] = [];
    const insets: number[] = [];

    for (const size of SIZES) {
      await draw({ size });

      const { offsetHeight: single } = one(SHELL);

      await draw({
        size,
        value: ['x'.repeat(70), 'y'.repeat(70)],
      });

      const [first, second] = all(BODY)
        .map((body) => {
          return body.getBoundingClientRect();
        });
      const { offsetHeight: wrapped } = one(SHELL);
      const { top } = one(SHELL).getBoundingClientRect();

      heights.push(single);
      insets.push(Math.round((first?.top ?? NaN) - top));
      expect((second?.top ?? NaN) - (first?.bottom ?? NaN)).toBeCloseTo(5, 0);
      expect(wrapped).toBeGreaterThan(single);
    }

    expect(heights).toEqual([28, 36]);
    expect(insets).toEqual([4, 7]);
  });

  it('lights the tag the keyboard is on', async () => {
    await draw({ value: ['react', 'zag'] });

    const [rest] = styles(BODY, 'background-color');

    await userEvent.click(one(CONTROL));
    await userEvent.keyboard('{ArrowLeft}');

    await expect.poll(() => {
      return styles(BODY, 'background-color')[1];
    }).not.toBe(rest);

    const [first] = styles(BODY, 'background-color');
    const [quiet, lit] = styles(BODY, 'color');

    expect(first).toBe(rest);
    expect(lit).not.toBe(quiet);
  });

  it('cuts a long tag off with an ellipsis, on one line', async () => {
    await draw({ value: ['long words '.repeat(30)] });

    const {
      scrollWidth,
      clientWidth,
      offsetHeight,
    } = one(TEXT);
    const [ending] = styles(TEXT, 'text-overflow');

    expect(scrollWidth).toBeGreaterThan(clientWidth);
    expect(offsetHeight).toBeLessThan(30);
    expect(ending).toBe('ellipsis');
  });

  it.each([[REMOVE, REMOVE], [CLEAR, DISC]])('answers a pointer on %s', async (button, lit) => {
    await draw();

    const [rest] = styles(lit, 'background-color');

    await userEvent.hover(one(button));

    await expect.poll(() => {
      return styles(lit, 'background-color')[0];
    }).not.toBe(rest);
  });

  it('stands its clear button at the end of the first row, and shares that row while there is room', async () => {
    stage.host().style.width = '250px';
    await draw({ value: ['react', 'zag'] });

    const {
      right,
      top,
      bottom,
    } = one(SHELL).getBoundingClientRect();
    const disc = one(DISC).getBoundingClientRect();
    const tops = all(`${BODY}, ${CONTROL}`)
      .map((element) => {
        return element.offsetTop;
      });
    const rows = new Set(tops);

    expect(right - disc.right).toBeCloseTo(11);
    expect(disc.top - top).toBeCloseTo(bottom - disc.bottom);
    expect(disc.width).toBe(16);
    expect(rows.size).toBe(1);
  });

  it('keeps the place of its clear button while there is nothing to clear', async () => {
    await draw({ value: [] });

    const { width } = one(CLEAR).getBoundingClientRect();
    const [shown] = styles(CLEAR, 'visibility');

    expect(width).toBeGreaterThan(0);
    expect(shown).toBe('hidden');
  });

  it('settles a tag in and leaves the others where they are', async () => {
    const held = holdHalfway();

    await hand(['react', 'zag']);

    const first = held.length;

    await hand([
      'react',
      'zag',
      'stylex',
    ]);

    const opacities = styles(TAG, 'opacity').map(Number);
    const [
      react,
      zag,
      stylex,
    ] = opacities;

    expect(first).toBe(0);
    expect([react, zag]).toEqual([1, 1]);
    expect(stylex).toBeGreaterThan(0);
    expect(stylex).toBeLessThan(1);
  });

  it('fades a tag out where it stood while the next ones close the gap', async () => {
    await hand([
      'react',
      'react',
      'zag',
    ]);

    const [
      ,
      second,
      third,
    ] = all(TAG);
    const left = second?.offsetLeft;
    const start = third?.getBoundingClientRect().left ?? NaN;
    const held = holdHalfway();

    await hand(['react', 'zag']);

    const [
      ,
      zag,
      ghost,
    ] = all(TAG);
    const midway = zag?.getBoundingClientRect().left ?? NaN;
    const stood = ghost?.offsetLeft;
    const [ghostOpacity] = styles(`${TAG}[inert]`, 'opacity');

    held
      .forEach((animation) => {
        animation.finish();
      });

    await expect.poll(() => {
      return all(TAG).length;
    }).toBe(2);

    const end = zag?.getBoundingClientRect().left ?? NaN;
    const faded = Number(ghostOpacity);

    expect(stood).toBe(left);
    expect(faded).toBeLessThan(1);
    expect(midway).toBeGreaterThan(end);
    expect(midway).toBeLessThan(start);
  });

  it('fades a tag in on the row it moves to, and keeps one edited in place still', async () => {
    stage.host().style.width = '250px';

    await hand([
      'typescript',
      'accessibility',
      'motion',
    ]);

    const held = holdHalfway();

    await hand([
      'typescript',
      'accessibility',
      'edited',
    ]);

    const { length: edited } = held;

    await hand(['accessibility', 'edited']);

    const [stays, crosses] = styles(TAG, 'opacity').map(Number);

    expect(edited).toBe(0);
    expect(stays).toBe(1);
    expect(crosses).toBeLessThan(1);
  });

  it('eases its well to the rows it holds', async () => {
    stage.host().style.width = '250px';
    await hand(['react']);

    holdHalfway();

    await hand([
      'react',
      'x'.repeat(20),
      'y'.repeat(20),
    ]);

    const { offsetHeight: full } = one('.burni-tags-input__tags');

    await expect.poll(() => {
      return one(SHELL).offsetHeight;
    }).toBeLessThan(full);

    const { offsetHeight: midway } = one(SHELL);

    expect(midway).toBeGreaterThan(36);
  });

  it('keeps room to type beside its tags, and takes a new row for it', async () => {
    await draw({ value: ['x'.repeat(200)] });

    const { offsetWidth, offsetTop } = one(CONTROL);
    const { offsetTop: tag } = one(BODY);

    expect(offsetWidth).toBeGreaterThan(40);
    expect(offsetTop).toBeGreaterThan(tag);
  });

  it('edits a tag in the size it is read in, with no ring of its own', async () => {
    // Inside the window, or the first press scrolls the tag from under the second.
    stage.host().style.width = '300px';
    await draw();
    await userEvent.dblClick(one(TEXT));

    await expect.poll(() => {
      return document.activeElement;
    }).toBe(one(EDIT));

    const [read] = styles(BODY, 'font-size');
    const [edited] = styles(EDIT, 'font-size');
    const [ring] = styles(EDIT, 'outline-style');

    expect(edited).toBe(read);
    expect(ring).toBe('none');
  });

  it('keeps a long tag inside its box, read or being edited', async () => {
    await draw({ value: ['x'.repeat(200)] });

    const { offsetWidth: shell } = one(SHELL);
    const { offsetWidth: body } = one(BODY);

    await userEvent.dblClick(one(TEXT));

    await expect.poll(() => {
      return one(EDIT).offsetWidth;
    }).toBeGreaterThan(100);

    const { offsetWidth: edit } = one(EDIT);
    const { offsetWidth: shellAfter } = one(SHELL);

    expect(shell).toBe(600);
    expect(shellAfter).toBe(600);
    expect(body).toBeLessThan(600);
    expect(edit).toBeLessThan(600);
  });

  it('swaps a tag for the box that edits it', async () => {
    // Inside the window, or the first press scrolls the tag from under the second.
    stage.host().style.width = '300px';
    await draw();

    const before = styles(BODY, 'display');

    await userEvent.dblClick(one(TEXT));

    await expect.poll(() => {
      return styles(BODY, 'display');
    }).toEqual(['none']);

    expect(before).not.toEqual(['none']);
  });

  it('rings its box once when the keyboard reaches it, read-only too', async () => {
    await draw({ readOnly: true });

    const [before] = styles(SHELL, 'box-shadow');

    await userEvent.tab();

    await expect.poll(() => {
      return styles(SHELL, 'box-shadow')[0];
    }).not.toBe(before);

    const outlines = styles(SHELL, 'outline-style');

    expect(document.activeElement).toBe(one(SHELL));
    expect(outlines).toEqual(['none']);
  });

  it('takes a reader to it when a form needs a tag', async () => {
    const onSubmit = vi.fn();

    await stage.draw(
      <form onSubmit={onSubmit}>
        <TagsInput
          label="Topics"
          name="topics"
          value={[]}
          onValueChange={vi.fn()}
          required
        />
        <button type="submit">Save</button>
      </form>,
    );

    await userEvent.click(one('form > button'));

    await expect.poll(() => {
      return document.activeElement;
    }).toBe(one('.burni-tags-input__control'));

    const drawnInputs = all('.burni-tags-input__input')
      .map((input) => {
        return input.offsetWidth;
      });

    expect(onSubmit).not.toHaveBeenCalled();
    expect(drawnInputs).toEqual([1]);
  });
});
