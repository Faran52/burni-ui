import {
  Material,
  Toggle,
  type ToggleProps,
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
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const TOGGLE = '.burni-toggle';
const TIERS = ['chrome', 'flat'] as const;

let drawn = 0;

const draw = async (props: Partial<ToggleProps> = {}, tier: 'chrome' | 'flat' = 'chrome'): Promise<void> => {
  drawn += 1;

  await stage.draw(
    <Material key={drawn} tier={tier}>
      <Toggle
        label="Bold"
        pressed={false}
        onPressedChange={vi.fn()}
        {...props}
      />
    </Material>,
  );
};

const look = (property: string): string | undefined => {
  const [value] = styles(TOGGLE, property);

  return value;
};

// Its colours fade, so the last frame of the fade is what counts.
const settled = async (): Promise<string[]> => {
  await expect.poll(() => {
    return one(TOGGLE).getAnimations().length;
  }).toBe(0);

  const colors = [look('color') ?? '', look('background-color') ?? ''];

  return colors;
};

describe('Toggle', () => {
  it('is lit and raised while it is pressed, and only lit on a flat surface', async () => {
    const shadows: boolean[] = [];

    for (const tier of TIERS) {
      await draw({}, tier);

      const [ink, fill] = await settled();
      const rest = look('box-shadow');

      await draw({ pressed: true }, tier);

      const [litInk, litFill] = await settled();
      const raised = look('box-shadow') !== 'none';

      expect(rest).toBe('none');
      expect(fill).toBe('rgba(0, 0, 0, 0)');
      expect(litInk).not.toBe(ink);
      expect(litFill).not.toBe(fill);
      shadows.push(raised);
    }

    expect(shadows).toEqual([true, false]);
  });

  it('answers a pointer while it is off, and keeps its pressed look under one', async () => {
    await draw();

    const off = await settled();

    await userEvent.hover(one(TOGGLE));
    await expect.poll(settled).not.toEqual(off);

    const [hoverInk, hoverFill] = await settled();

    expect(hoverInk).not.toBe(off[0]);
    expect(hoverFill).not.toBe(off[1]);

    await userEvent.unhover(document.body);
    await draw({ pressed: true });

    const on = await settled();

    await userEvent.hover(one(TOGGLE));

    const hovered = one(TOGGLE).matches(':hover');
    const under = await settled();

    expect(hovered).toBe(true);
    expect(under).toEqual(on);
  });

  it('is dim and out of reach of a pointer and the keyboard while disabled, pressed or not', async () => {
    await draw({ pressed: true });

    const [usual] = await settled();

    await draw({
      pressed: true,
      disabled: true,
    });

    const [dim] = await settled();
    const opacity = look('opacity');
    const pointer = look('pointer-events');

    await userEvent.tab();

    const reached = document.activeElement === one(TOGGLE);

    expect(dim).not.toBe(usual);
    expect(opacity).toBe('0.5');
    expect(pointer).toBe('none');
    expect(reached).toBe(false);
  });

  it('draws a ring for the keyboard and none for a pointer', async () => {
    await draw();

    const rest = look('outline-style');

    await userEvent.click(one(TOGGLE));

    const clicked = look('outline-style');

    await draw();
    await userEvent.tab();
    await still(TOGGLE);

    const focused = document.activeElement === one(TOGGLE);
    const ring = [
      look('outline-style'),
      look('outline-width'),
      look('outline-offset'),
    ];

    expect(rest).toBe('none');
    expect(clicked).toBe('none');
    expect(focused).toBe(true);

    expect(ring).toEqual([
      'solid',
      '2px',
      '1px',
    ]);
  });

  it('is as wide as its text, with a mark beside it and what it says under it', async () => {
    await draw({
      hint: 'Applies to the output pane only.',
      children: (
        <>
          <svg
            className="mark"
            width="12"
            height="12"
          />
          <span className="text">Bold</span>
        </>
      ),
    });

    const toggle = one(TOGGLE).getBoundingClientRect();
    const mark = one('.mark').getBoundingClientRect();
    const text = one('.text').getBoundingClientRect();
    const hint = one('.burni-field__hint').getBoundingClientRect();
    const insets = [
      mark.left - toggle.left,
      text.left - mark.right,
      toggle.right - text.right,
      toggle.height,
      hint.top - toggle.bottom,
    ]
      .map(Math.round);
    const middle = (mark.top + (mark.height / 2)) - (text.top + (text.height / 2));
    const above = text.top - toggle.top;
    const below = toggle.bottom - text.bottom;
    const radius = look('border-top-left-radius');

    expect(insets).toEqual([
      10,
      6,
      10,
      28,
      5,
    ]);

    const offMiddle = Math.abs(middle);

    expect(offMiddle).toBeLessThan(1);
    expect(above).toBeCloseTo(below, 0);
    expect(toggle.width).toBeLessThan(hint.width);
    expect(radius).not.toBe('0px');
  });

  it('is named by its label whatever it draws, and draws the label when given nothing else', async () => {
    await draw();

    const plain = one(TOGGLE).textContent;
    const notes = all('.burni-field__hint, .burni-field__error');

    await draw({ children: 'B' });

    const toggle = one(TOGGLE);
    const name = toggle.getAttribute('aria-label');

    expect(plain).toBe('Bold');
    expect(notes).toHaveLength(0);
    expect(toggle.textContent).toBe('B');
    expect(name).toBe('Bold');
  });

  it('fades between its looks', async () => {
    await draw();

    const fades = look('transition-property');

    expect(fades).toBe('color, background-color, box-shadow');
  });

  it('puts the class and id of its caller on the button alone', async () => {
    await draw({
      className: 'mine',
      id: 'bold',
    });

    const classed = all('.mine');
    const named = one('#bold');

    const toggle = one(TOGGLE);

    expect(classed).toEqual([toggle]);
    expect(named).toBe(toggle);
  });
});
