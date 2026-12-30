import {
  Card,
  type CardProps,
  Material,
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

const CARD = '.burni-card';

const draw = async (props: Partial<CardProps> = {}): Promise<void> => {
  await stage.draw(<Card {...props}><p className="inside">Body</p></Card>);
};

describe('Card', () => {
  it('fills its space and starts its text at the start, pressed or not', async () => {
    const readings: string[] = [];
    const cases: readonly Partial<CardProps>[] = [
      {},
      { href: '#there' },
      { onClick: vi.fn() },
    ];

    for (const props of cases) {
      await draw(props);

      const { tagName, offsetWidth } = one(CARD);
      const [align] = styles('.inside', 'text-align');

      readings.push(`${tagName} ${String(offsetWidth)} ${String(align)}`);
    }

    expect(readings).toEqual([
      'DIV 600 start',
      'A 600 start',
      'BUTTON 600 start',
    ]);
  });

  it('looks pressable only when it is', async () => {
    await draw();

    const [still] = styles(CARD, 'cursor');
    const { interactive: none } = one(CARD).dataset;

    await draw({ href: '#there' });

    const [link] = styles(CARD, 'cursor');
    const { interactive } = one(CARD).dataset;

    expect(still).not.toBe('pointer');
    expect(link).toBe('pointer');
    expect([none, interactive]).toEqual([undefined, '']);
  });

  it('eases its lift under the pointer, and settles under a press', async () => {
    const eased: string[] = [];

    await draw({ onClick: vi.fn() });

    one(CARD)
      .addEventListener('transitionrun', ({ propertyName }) => {
        eased.push(propertyName);
      });

    await userEvent.hover(one(CARD));

    await expect.poll(() => {
      return eased;
    }).toEqual(expect.arrayContaining(['background-color', 'box-shadow']));

    await userEvent.click(one(CARD));

    await expect.poll(() => {
      return eased;
    }).toContain('scale');
  });

  it('answers a press, and neither presses nor leads anywhere when disabled', async () => {
    const onClick = vi.fn();

    await draw({ onClick });
    await userEvent.click(one(CARD));

    const pressed = onClick.mock.calls.length;

    await draw({
      onClick,
      disabled: true,
    });

    const { tagName } = one(CARD);
    const [dim] = styles(CARD, 'opacity');
    const spoken = one(CARD).getAttribute('aria-disabled');

    expect(pressed).toBe(1);
    expect(tagName).toBe('DIV');
    expect(dim).toBe('0.42');
    expect(spoken).toBe('true');
  });

  it('draws a head only for a title, its action at the far end', async () => {
    await draw();

    const bare = all('.burni-card__head');
    const quiet = one(CARD).getAttribute('aria-disabled');

    await draw({
      title: 'Usage',
      action: <span className="action">All</span>,
    });

    const { right } = one('.action').getBoundingClientRect();
    const head = one('.burni-card__head').getBoundingClientRect();

    expect(bare).toHaveLength(0);
    expect(quiet).toBeNull();
    expect(right).toBeCloseTo(head.right, 0);
  });

  it('is opaque on a flat surface and glass on any other', async () => {
    await draw();

    const [glass] = styles(CARD, 'backdrop-filter');

    await stage.draw(<Material key="flat" tier="flat"><Card>Body</Card></Material>);

    const [flat] = styles(CARD, 'backdrop-filter');

    expect(glass).not.toBe('none');
    expect(flat).toBe('none');
  });
});
