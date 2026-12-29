import { Alert, Badge } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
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

  it('breaks a word too long for it', async () => {
    await stage.draw(<Alert>{'w'.repeat(300)}</Alert>);

    const alert = one('.burni-alert');

    expect(alert.scrollWidth).toBe(alert.clientWidth);
  });
});
