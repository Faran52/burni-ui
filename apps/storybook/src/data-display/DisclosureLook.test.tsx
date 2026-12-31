import {
  Disclosure,
  type DisclosureProps,
  type DisclosureSize,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const SIZES: readonly DisclosureSize[] = ['sm', 'md'];

const MARK = '.burni-disclosure__mark';

const draw = async (props: Partial<DisclosureProps> = {}): Promise<void> => {
  await stage.draw(
    <Disclosure
      summary="Rules"
      open={false}
      {...props}
    >
      All of them.
    </Disclosure>,
  );
};

const gap = (): number => {
  const { right } = one(MARK).getBoundingClientRect();
  const trigger = one('.burni-disclosure__trigger').getBoundingClientRect();

  return Math.round(trigger.right - right);
};

describe('Disclosure', () => {
  it('turns its mark over when open, unless the mark holds still', async () => {
    await draw();

    const [shut] = styles(MARK, 'rotate');
    const flags = [one('.burni-disclosure').dataset.open];

    await draw({ open: true });

    await expect.poll(() => {
      return styles(MARK, 'rotate')[0];
    }).toBe('180deg');

    flags.push(one('.burni-disclosure').dataset.open);

    await draw({
      open: true,
      markStatic: true,
    });

    await expect.poll(() => {
      return styles(MARK, 'rotate')[0];
    }).toBe('0deg');

    expect(shut).toBe('0deg');
    expect(flags).toEqual([undefined, '']);
  });

  it('keeps the mark at the far end, with a figure before it or without', async () => {
    await draw();

    const bare = gap();
    const none = all('.burni-disclosure__meta');

    await draw({ meta: '3' });

    const full = gap();
    const { right } = one('.burni-disclosure__meta').getBoundingClientRect();
    const { left } = one(MARK).getBoundingClientRect();

    expect([bare, full]).toEqual([4, 4]);
    expect(none).toHaveLength(0);
    expect(right).toBeLessThan(left);
  });

  it('is a compact row as wide as its summary when small, and full width with a figure', async () => {
    const boxes = (): readonly DOMRect[] => {
      const trigger = one('.burni-disclosure__trigger').getBoundingClientRect();
      const root = one('.burni-disclosure').getBoundingClientRect();
      const pair: readonly DOMRect[] = [trigger, root];
      return pair;
    };

    await draw();
    const [regular] = boxes();

    await draw({ size: 'sm' });
    const [compact, room] = boxes();

    await draw({
      size: 'sm',
      meta: '3',
    });

    const [filled] = boxes();

    expect(compact?.height).toBeLessThan((regular?.height ?? 0) - 10);
    expect(compact?.width).toBeLessThan((room?.width ?? 0) / 2);
    expect(filled?.width).toBe(room?.width);
  });

  it.each(SIZES)('keeps a long summary inside its space at %s', async (size) => {
    const words = 'a_very_long_summary'.repeat(60);
    const cut = {
      minWidth: 0,
      overflow: 'hidden',
    };
    const summary = <span style={cut}>{words}</span>;

    await draw({
      size,
      summary,
    });

    const { width } = one('.burni-disclosure__trigger').getBoundingClientRect();
    const { width: room } = one('.burni-disclosure').getBoundingClientRect();

    expect(width).toBeLessThanOrEqual(room);
  });

  it('draws the mark it was given in place of its own', async () => {
    await draw();

    const own = one(MARK).querySelectorAll('svg').length;

    await draw({ mark: '+' });

    const { textContent } = one(MARK);

    expect(own).toBe(1);
    expect(textContent).toBe('+');
  });
});
