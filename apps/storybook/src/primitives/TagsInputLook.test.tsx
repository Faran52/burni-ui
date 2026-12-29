import { TagsInput, type TagsInputProps } from '@burni-ui/react';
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

const SHELL = '.burni-field__shell';
const BODY = '.burni-tags-input__tag-body';
const TEXT = '.burni-tags-input__tag-text';
const EDIT = '.burni-tags-input__tag-control';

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

describe('TagsInput', () => {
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
