import {
  Alert,
  Badge,
  Button,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const TONES = [
  'neutral',
  'info',
  'success',
  'warn',
  'error',
] as const;

describe.each([
  [
    'Alert',
    Alert,
    '.burni-alert',
  ],
  [
    'Badge',
    Badge,
    '.burni-badge',
  ],
] as const)('%s', (_, Toned, selector) => {
  it('gives each tone a wash and an ink of its own', async () => {
    const drawn = TONES
      .map((tone) => {
        return <Toned key={tone} tone={tone}>Saved</Toned>;
      });

    await stage.draw(drawn);

    const washes = new Set(styles(selector, 'background-color'));
    const inks = new Set(styles(selector, 'color'));

    expect(washes.size).toBe(TONES.length);
    expect(inks.size).toBe(TONES.length);
  });
});

describe('Alert', () => {
  it('reads as one sentence, whatever is stressed inside it', async () => {
    await stage.draw(
      <Alert>
        Pay
        {' '}
        <b>Anna</b>
        {' '}
        before Friday
      </Alert>,
    );

    const sentence = one('.burni-alert__text');
    const stressed = one('b').getBoundingClientRect();
    const space = document.createRange();

    space.selectNodeContents(sentence);
    space.setEndBefore(one('b'));

    const before = space.getBoundingClientRect();

    expect(sentence.textContent).toBe('Pay Anna before Friday');
    expect(stressed.left - before.right).toBeLessThan(1);
  });

  it.each([
    ['one line', 'Saved'],
    ['several lines', 'Saved '.repeat(100)],
    ['a line a button stands in', <Button key="undo">Undo</Button>],
  ])('stands its mark in the middle of the first of %s', async (_, words) => {
    await stage.draw(<Alert>{words}</Alert>);

    const text = document.createRange();

    text.selectNodeContents(one('.burni-alert__text'));

    const [line] = text.getClientRects();
    const mark = one('.burni-alert__mark svg').getBoundingClientRect();
    const lineMiddle = (line?.top ?? 0) + (line?.height ?? 0) / 2;
    const offset = Math.abs(mark.top + mark.height / 2 - lineMiddle);

    expect(offset).toBeLessThan(2);
  });

  it('keeps its words in the ink of the page, whatever its tone', async () => {
    const drawn = TONES
      .map((tone) => {
        return <Alert key={tone} tone={tone}>Saved</Alert>;
      });

    await stage.draw(drawn);

    const inks = new Set(styles('.burni-alert__text', 'color'));

    expect(inks.size).toBe(1);
  });

  it('eases from one tone to another', async () => {
    await stage.draw(<Alert tone="warn">Saving</Alert>);

    const eased = vi.fn();

    one('.burni-alert').addEventListener('transitionrun', eased);
    await stage.draw(<Alert tone="success">Saved</Alert>);

    await expect.poll(() => {
      return eased.mock.calls.length;
    }).toBeGreaterThan(0);
  });

  it('breaks a word too long for it', async () => {
    await stage.draw(<Alert>{'w'.repeat(300)}</Alert>);

    const alert = one('.burni-alert');

    expect(alert.scrollWidth).toBe(alert.clientWidth);
  });
});
