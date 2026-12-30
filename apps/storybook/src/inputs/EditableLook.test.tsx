import { Editable, type EditableProps } from '@burni-ui/react';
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
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const PREVIEW = '.burni-editable__preview';
const CONTROL = '.burni-editable__control';
const AREA = '.burni-editable__area';
const NOTES = '.burni-field__hint, .burni-field__error';

let drawn = 0;

// Each drawing is a new one: a machine reads `defaultEdit` once.
const draw = async (props: Partial<EditableProps> = {}): Promise<void> => {
  drawn += 1;

  await stage.draw(
    <Editable
      key={drawn}
      label="Run name"
      value="Nightly index"
      onValueChange={vi.fn()}
      {...props}
    />,
  );
};

const boxOf = (selector: string): readonly number[] => {
  const {
    x,
    y,
    width,
    height,
  } = one(selector).getBoundingClientRect();

  const box: readonly number[] = [
    x,
    y,
    width,
    height,
  ];

  return box;
};

const heard = (selector: string): ReadonlySet<string> => {
  const properties = new Set<string>();

  one(selector)
    .addEventListener('transitionrun', ({ propertyName }) => {
      properties.add(propertyName);
    });

  return properties;
};

describe('Editable', () => {
  it('swaps the text for a box of the same place and size', async () => {
    await draw();

    const closed = styles(`${PREVIEW}, ${CONTROL}`, 'visibility');
    const text = boxOf(PREVIEW);

    await draw({ defaultEdit: true });

    const open = styles(`${PREVIEW}, ${CONTROL}`, 'visibility');
    const box = boxOf(CONTROL);

    expect(closed).toEqual(['hidden', 'visible']);
    expect(open).toEqual(['visible', 'hidden']);
    expect(box).toEqual(text);
  });

  it('keeps one line to press while it is empty, sized to its text or not', async () => {
    await draw();

    const { offsetHeight: line } = one(PREVIEW);

    await draw({ value: '' });

    const { offsetHeight: empty } = one(PREVIEW);

    await draw({
      value: '',
      autoResize: false,
    });

    const { offsetHeight: fixed } = one(PREVIEW);
    const [display] = styles(PREVIEW, 'display');

    expect([empty, fixed]).toEqual([line, line]);
    expect(display).toBe('block');
  });

  it('shows its two buttons only while it is being edited', async () => {
    await draw();

    const closed = styles('.burni-editable__actions button', 'visibility');

    await draw({ defaultEdit: true });

    const open = styles('.burni-editable__actions button', 'visibility');

    expect(closed).toEqual(['hidden', 'hidden']);
    expect(open).toEqual(['visible', 'visible']);
  });

  it('eases the well and its buttons in around text that has already traded places', async () => {
    await draw();

    const well = heard(AREA);
    const button = heard('.burni-editable__submit');

    await userEvent.click(one(PREVIEW));

    const [text] = styles(CONTROL, 'visibility');

    await expect.poll(() => {
      return Array.from(well);
    }).toEqual(expect.arrayContaining(['background-color', 'box-shadow']));

    await expect.poll(() => {
      return Array.from(button);
    }).toContain('opacity');

    expect(text).toBe('visible');
  });

  it('sets its buttons beside the box, and cuts text too long for the row', async () => {
    await draw({ defaultEdit: true });

    const { right: box } = one(CONTROL).getBoundingClientRect();
    const { left: button } = one('.burni-editable__submit').getBoundingClientRect();

    await draw({ value: 'Nightly index '.repeat(20) });

    const { right: text } = one(PREVIEW).getBoundingClientRect();
    const { right: row } = one('.burni-editable').getBoundingClientRect();

    expect(button - box).toBeCloseTo(6);
    expect(text).toBeLessThanOrEqual(row);
  });

  it.each([true, false])('takes the whole row when told to, with autoResize %s', async (autoResize) => {
    await draw({
      autoResize,
      fill: true,
    });

    const { width: row } = one('.burni-editable').getBoundingClientRect();
    const { width: actions } = one('.burni-editable__actions').getBoundingClientRect();
    const text = boxOf(PREVIEW);
    const [
      ,
      ,
      width,
    ] = text;

    await draw({
      autoResize,
      fill: true,
      defaultEdit: true,
    });

    const box = boxOf(CONTROL);

    expect(width).toBeCloseTo(row - actions - 6);
    expect(box).toEqual(text);
  });

  it('lights under a pointer, unless it may only be read', async () => {
    await draw();
    await userEvent.hover(one(PREVIEW));

    await still(AREA);

    const [ready] = styles(AREA, 'background-color');
    const [text] = styles(PREVIEW, 'cursor');

    await draw({ readOnly: true });
    await userEvent.hover(one(PREVIEW));

    const [quiet] = styles(AREA, 'background-color');
    const [plain] = styles(PREVIEW, 'cursor');

    expect(ready).not.toBe('rgba(0, 0, 0, 0)');
    expect(quiet).toBe('rgba(0, 0, 0, 0)');
    expect([text, plain]).toEqual(['text', 'auto']);
  });

  it.each(['click', 'dblclick'] as const)('hands focus back to the text, on %s', async (activationMode) => {
    await draw({ activationMode });

    const preview = one(PREVIEW);
    const control = one(CONTROL);

    await userEvent.dblClick(preview);

    await expect.poll(() => {
      return document.activeElement;
    }).toBe(control);

    await userEvent.keyboard('{Enter}');

    await expect.poll(() => {
      return document.activeElement;
    }).toBe(preview);

    const [ring] = styles(PREVIEW, 'outline-style');

    expect(ring).toBe('solid');
  });

  it('mutes a placeholder standing in for the text', async () => {
    await draw();

    const [written] = styles(PREVIEW, 'color');

    await draw({
      value: '',
      placeholder: 'Name this run',
    });

    const [standing] = styles(PREVIEW, 'color');
    const { textContent } = one(PREVIEW);

    expect(textContent).toBe('Name this run');
    expect(standing).not.toBe(written);
  });

  it('edges the box while it is wrong, focused or not', async () => {
    const edges: string[] = [];
    const states = [false, true];

    for (const invalid of states) {
      await draw({
        invalid,
        defaultEdit: true,
        submitMode: 'none',
      });

      const control = one(CONTROL);

      await expect.poll(() => {
        return document.activeElement;
      }).toBe(control);

      await still(AREA);
      edges.push(...styles(AREA, 'box-shadow'));
      control.blur();
      await still(AREA);
      edges.push(...styles(AREA, 'box-shadow'));
    }

    const distinct = new Set(edges);

    expect(distinct.size).toBe(4);
  });

  it('dims and lets nothing through when disabled', async () => {
    await draw();

    const ready = [...styles('.burni-editable', 'opacity'), ...styles('.burni-editable', 'pointer-events')];

    await draw({ disabled: true });

    const held = [...styles('.burni-editable', 'opacity'), ...styles('.burni-editable', 'pointer-events')];

    expect(ready).toEqual(['1', 'auto']);
    expect(held).toEqual(['0.5', 'none']);
  });

  it('draws its label, hint and error only when it has them, one under another', async () => {
    await draw({ className: 'mine' });

    const bare = all(NOTES);
    const mine = all('.mine');
    const { offsetWidth: shown } = one('label');

    await draw({
      hideLabel: true,
      hint: 'Seen by your team',
      error: 'Taken',
    });

    const notes = all(NOTES)
      .map((note) => {
        return note.textContent;
      });
    const { bottom } = one('.burni-editable').getBoundingClientRect();
    const { top } = one('.burni-field__hint').getBoundingClientRect();
    const { offsetWidth: hidden } = one('label');

    expect(bare).toHaveLength(0);
    expect(mine).toHaveLength(1);
    expect(notes).toEqual(['Seen by your team', 'Taken']);
    expect(top).toBeGreaterThan(bottom);
    expect(shown).toBeGreaterThan(1);
    expect(hidden).toBe(1);
  });
});
