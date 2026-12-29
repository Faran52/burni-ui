import {
  Accordion,
  type AccordionItem,
  type AccordionProps,
} from '@burni-ui/react';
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
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const ITEM = '.burni-accordion__item';
const TRIGGER = '.burni-accordion__trigger';
const MARK = '.burni-accordion__mark';
const OPEN = ['a'];
const ITEMS: readonly AccordionItem[] = [
  {
    value: 'a',
    summary: 'Rules',
    content: 'All of them.',
  },
  {
    value: 'b',
    summary: 'Hooks',
    content: 'Two.',
    meta: '2',
  },
  {
    value: 'c',
    summary: 'Agents',
    content: 'None.',
    disabled: true,
  },
];

const draw = async (props: Partial<AccordionProps> = {}): Promise<void> => {
  await stage.draw(
    <Accordion
      key={props.orientation}
      items={ITEMS}
      value={OPEN}
      {...props}
    />,
  );
};

describe('Accordion', () => {
  it('rules between its sections, whichever way they run', async () => {
    await draw();

    const under = styles(ITEM, 'border-bottom-width');
    const lefts = new Set(all(ITEM)
      .map((item) => {
        return item.offsetLeft;
      }));

    await draw({ orientation: 'horizontal' });

    const beside = styles(ITEM, 'border-inline-end-width');
    const below = styles(ITEM, 'border-bottom-width');
    const tops = new Set(all(ITEM)
      .map((item) => {
        return item.offsetTop;
      }));

    expect(under).toEqual([
      '1px',
      '1px',
      '0px',
    ]);

    expect(lefts.size).toBe(1);

    expect(beside).toEqual([
      '1px',
      '1px',
      '0px',
    ]);

    expect(below).toEqual([
      '0px',
      '0px',
      '0px',
    ]);

    expect(tops.size).toBe(1);
  });

  it('turns the mark over when open, and keeps every mark at the far end', async () => {
    await draw();

    await expect.poll(() => {
      return styles(MARK, 'rotate');
    }).toEqual([
      '180deg',
      '0deg',
      '0deg',
    ]);

    const rights = new Set(all(MARK)
      .map((mark) => {
        return Math.round(mark.getBoundingClientRect().right);
      }));
    const metas = all('.burni-accordion__meta');
    const [open, shut] = styles(MARK, 'color');

    expect(rights.size).toBe(1);
    expect(metas).toHaveLength(1);
    expect(open).not.toBe(shut);
  });

  it('turns the mark on the clock its panel opens by', async () => {
    await draw();

    const [mark = ''] = styles(MARK, 'transition-duration');
    const [panel = ''] = styles('.burni-accordion__panel', 'transition-duration');
    const [turning] = mark.split(', ');

    expect(turning).toBe(panel);
  });

  it('dims a section that will not open', async () => {
    await draw();

    const [
      ,
      ready,
      stuck,
    ] = styles(TRIGGER, 'color');
    const cursors = styles(TRIGGER, 'cursor');

    expect(stuck).not.toBe(ready);

    expect(cursors).toEqual([
      'pointer',
      'pointer',
      'not-allowed',
    ]);
  });

  it('draws the mark it was given in place of its own', async () => {
    await draw();

    const own = one(MARK).querySelectorAll('svg').length;

    await draw({ mark: '+' });

    const { textContent } = one(MARK);

    expect(own).toBe(1);
    expect(textContent).toBe('+');
  });

  it('says which section has focus, and that none has', async () => {
    const onFocusChange = vi.fn();

    await draw({ onFocusChange });

    one(TRIGGER).focus();

    await expect.poll(() => {
      return onFocusChange.mock.lastCall;
    }).toEqual(['a']);

    one(TRIGGER).blur();

    await expect.poll(() => {
      return onFocusChange.mock.lastCall;
    }).toEqual([null]);
  });
});
