import { Textarea, type TextareaProps } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  all,
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const BOX = '.burni-textarea__control';
const SHELL = '.burni-field__shell';

const draw = async (props: Partial<TextareaProps> = {}): Promise<void> => {
  await stage.draw(
    <form id="here">
      <Textarea
        label="Notes"
        value=""
        onValueChange={vi.fn()}
        {...props}
      />
    </form>,
  );
};

const box = (): HTMLTextAreaElement => {
  const element = one(BOX);

  if (!(element instanceof HTMLTextAreaElement)) {
    throw new TypeError('The control is not a textarea.');
  }

  return element;
};

describe('Textarea', () => {
  it('is four rows tall unless told, and tighter when small', async () => {
    await draw();

    const { rows, offsetHeight: four } = box();
    const [roomy] = styles(SHELL, 'padding-top');

    await draw({
      rows: 2,
      size: 'sm',
    });

    const { offsetHeight: two } = box();
    const [tight] = styles(SHELL, 'padding-top');

    expect(rows).toBe(4);
    expect(two).toBeCloseTo(four / 2, -1);
    expect([roomy, tight]).toEqual(['8px', '6px']);
  });

  it('gives the reader a handle, up and down only, unless it may not grow', async () => {
    await draw();

    const [free] = styles(BOX, 'resize');

    await draw({ resizable: false });

    const [fixed] = styles(BOX, 'resize');

    expect([free, fixed]).toEqual(['vertical', 'none']);
  });

  it('hands the box what it was given', async () => {
    await draw({
      value: 'Text',
      placeholder: 'Say more',
      form: 'elsewhere',
      required: true,
      readOnly: true,
      maxLength: 9,
    });

    const {
      value,
      placeholder,
      form,
      required,
      readOnly,
      maxLength,
      disabled,
    } = box();

    expect([
      value,
      placeholder,
      form?.id,
    ]).toEqual([
      'Text',
      'Say more',
      undefined,
    ]);

    expect([
      required,
      readOnly,
      maxLength,
      disabled,
    ]).toEqual([
      true,
      true,
      9,
      false,
    ]);
  });

  it('dims and refuses text when disabled', async () => {
    await draw();

    const [ready] = styles(SHELL, 'opacity');

    await draw({ disabled: true });

    await still(SHELL);

    const [dim] = styles(SHELL, 'opacity');
    const { disabled } = box();

    expect([ready, dim]).toEqual(['1', '0.5']);
    expect(disabled).toBe(true);
  });

  it('draws its label, hint and error only when it has them', async () => {
    await draw();

    const bare = all('.burni-field__hint, .burni-field__error');
    const { offsetWidth: drawn } = one('label');

    await draw({
      hideLabel: true,
      hint: 'Any',
      error: 'Too short',
    });

    const notes = all('.burni-field__hint, .burni-field__error')
      .map((note) => {
        return note.textContent;
      });
    const { offsetWidth: hidden } = one('label');

    expect(bare).toHaveLength(0);
    expect(notes).toEqual(['Any', 'Too short']);
    expect(drawn).toBeGreaterThan(1);
    expect(hidden).toBe(1);
  });
});
