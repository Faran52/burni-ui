import { SignaturePad, type SignaturePadProps } from '@burni-ui/react';
import { type FC, useState } from 'react';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const PAD = '.burni-signature-pad';
const GUIDE = '.burni-signature-pad__guide';
const CLEAR = '.burni-signature-pad__clear';
const NOTES = '.burni-field__notes';
const INK = '.burni-signature-pad__ink path';
const EMPTY: readonly string[] = [];
const SIGNED = ['M20 20L200 60L200 64L20 24Z'];

const SHOWN = [false, true];

const Held: FC<Partial<SignaturePadProps>> = ({ value: initial = EMPTY, ...props }) => {
  const [value, setValue] = useState(initial);

  return (
    <SignaturePad
      label="Signature"
      {...props}
      value={value}
      onValueChange={setValue}
    />
  );
};

const look = (name: string): string => {
  const element = one(PAD);

  return getComputedStyle(element)
    .getPropertyValue(name);
};

const strokes = (): number => {
  return all(INK).length;
};

const draw = async (): Promise<void> => {
  const pad = one(PAD);

  await userEvent.dragAndDrop(pad, pad, {
    sourcePosition: {
      x: 40,
      y: 50,
    },
    targetPosition: {
      x: 240,
      y: 90,
    },
  });
};

describe('SignaturePad', () => {
  it('puts the ink where the pointer went', async () => {
    await stage.draw(<Held />);
    await draw();
    await expect.poll(strokes).toBe(1);

    const pad = one(PAD).getBoundingClientRect();
    const ink = one(INK).getBoundingClientRect();

    const left = Math.abs(ink.left - pad.left - 40);
    const top = Math.abs(ink.top - pad.top - 50);

    expect(left).toBeLessThan(6);
    expect(top).toBeLessThan(6);
    // The pen trails a drag of so few moves, so the far end is only on its way.
    expect(ink.right - pad.left).toBeGreaterThan(140);
  });

  it('fades the guide as the pen lands, keeps the hint, and lets the button in after', async () => {
    await stage.draw(<Held hint="Sign here" />);

    const eased: string[] = [];

    stage
      .host()
      .addEventListener('transitionrun', ({ target, propertyName }) => {
        const [part] = target instanceof Element ? target.classList : [];

        eased.push(`${String(part)} ${propertyName}`);
      });

    const shown = [
      GUIDE,
      NOTES,
      CLEAR,
    ];

    const see = (): string[] => {
      return shown
        .flatMap((selector) => {
          return styles(selector, 'opacity');
        });
    };

    const fresh = see();
    const { height } = stage
      .host()
      .getBoundingClientRect();

    await draw();

    await expect.poll(see).toEqual([
      '0',
      '1',
      '1',
    ]);

    const { height: signed } = stage
      .host()
      .getBoundingClientRect();

    expect(fresh).toEqual([
      '1',
      '1',
      '0',
    ]);

    expect(signed).toBe(height);
    expect(eased).toContain('burni-signature-pad__guide opacity');
    expect(eased).toContain('burni-signature-pad__clear opacity');
  });

  it('is the size of the picture it posts, however wide its box', async () => {
    await stage.draw(<Held value={SIGNED} />);

    const { width, height } = one(PAD).getBoundingClientRect();
    const posted = stage
      .host()
      .querySelector('input')?.value ?? '';
    const picture = decodeURIComponent(posted);

    expect(picture).toContain(`viewBox="0 0 ${String(width)} ${String(height)}"`);
  });

  it('gives the focus and its ring to the pad once it is cleared from the keyboard', async () => {
    await stage.draw(<Held value={SIGNED} />);

    const before = look('outline-style');

    await userEvent.tab();

    const ringed = look('outline-style');

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await expect.poll(strokes).toBe(0);

    const after = look('outline-style');
    const focused = document.activeElement === one(PAD);

    expect(before).toBe('none');
    expect(ringed).toBe('solid');
    expect(after).toBe('solid');
    expect(focused).toBe(true);
  });

  it('keeps the clear button inside the pad', async () => {
    await stage.draw(<Held value={SIGNED} />);

    const pad = one(PAD).getBoundingClientRect();
    const button = page.getByRole('button', { name: 'Clear' })
      .element()
      .getBoundingClientRect();

    expect(button.right).toBeLessThan(pad.right);
    expect(button.bottom).toBeLessThan(pad.bottom);
    expect(button.left).toBeGreaterThan(pad.left + pad.width / 2);
  });

  it('does not look like something to draw on when it cannot be', async () => {
    await stage.draw(<Held />);

    const free = look('cursor');
    const well = look('background-color');

    await stage.draw(<Held readOnly />);

    const held = look('cursor');
    const flat = look('background-color');

    await stage.draw(<Held disabled />);

    const events = look('pointer-events');
    const opacity = look('opacity');

    expect(free).toBe('crosshair');
    expect(held).toBe('default');
    expect(flat).not.toBe(well);
    expect(events).toBe('none');
    expect(opacity).toBe('0.5');
  });

  it('is edged in another colour when invalid, with the error under it', async () => {
    await stage.draw(<Held />);

    const calm = look('box-shadow');

    await stage.draw(<Held error="Sign to go on" />);

    await still('.burni-field__fold');

    const wrong = look('box-shadow');
    const pad = one(PAD).getBoundingClientRect();
    const error = page.getByRole('alert')
      .element()
      .getBoundingClientRect();

    expect(wrong).not.toBe(calm);
    expect(error.top).toBeGreaterThanOrEqual(pad.bottom);
  });

  it('hides its label from the eye alone', async () => {
    const seen: boolean[] = [];

    for (const hideLabel of SHOWN) {
      await stage.draw(<Held hideLabel={hideLabel} />);

      const { width } = one('.burni-field__label').getBoundingClientRect();

      seen.push(width > 1);
    }

    expect(seen).toEqual([true, false]);
    expect(one('.burni-field__label').textContent).toBe('Signature');
  });
});
