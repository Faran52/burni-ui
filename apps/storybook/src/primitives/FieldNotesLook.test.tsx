import {
  Fieldset,
  Input,
  type InputProps,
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
const FOLD = '.burni-field__fold';
const ROOT = '.burni-field';
const SHELL = '.burni-field__shell';

const draw = async (props: Partial<InputProps> = {}): Promise<void> => {
  await stage.draw(
    <Input
      label="Name"
      value="Ada"
      onValueChange={vi.fn()}
      {...props}
    />,
  );
};

const moving = (selector: string): number => {
  return all(selector)
    .flatMap((element) => {
      return element.getAnimations();
    })
    .filter((animation) => {
      return animation instanceof CSSTransition;
    }).length;
};

describe('the well of a field', () => {
  it('lights its edge under a pointer, and keeps its ring there once it has the focus', async () => {
    const looks: (string | undefined)[] = [];

    const look = async (): Promise<void> => {
      await still(SHELL);

      const [shadow] = styles(SHELL, 'box-shadow');

      looks.push(shadow);
    };

    await draw();
    // The pointer rests where the last test left it.
    await userEvent.unhover(one(SHELL));
    await look();
    await userEvent.hover(one(SHELL));
    await look();
    await userEvent.click(one(`${SHELL} input`));
    await look();
    await userEvent.unhover(one(SHELL));
    await look();

    const [
      rest,
      hovered,
      both,
      focused,
    ] = looks;

    expect(hovered).not.toBe(rest);
    expect(both).not.toBe(hovered);
    expect(both).toBe(focused);
  });
});

describe('the notes of a field', () => {
  it('take no room while there are none, and do not move on the first draw', async () => {
    await draw();

    const { bottom } = one(ROOT).getBoundingClientRect();
    const { bottom: well } = one(SHELL).getBoundingClientRect();

    await draw({ error: 'Too short' });

    await stage.draw(
      <Input
        key="new"
        label="Name"
        value=""
        onValueChange={vi.fn()}
        error="Too short"
      />,
    );

    const first = moving(FOLD);

    expect(bottom).toBe(well);
    expect(first).toBe(0);
  });

  it('ease an error open and away, said once and never while it leaves', async () => {
    await draw();
    await draw({ error: 'Too short' });

    await expect.poll(() => {
      return moving(FOLD);
    }).toBeGreaterThan(0);

    const alerts = all('[role="alert"]');

    await still(FOLD);

    const { height: open } = one(ROOT).getBoundingClientRect();

    await draw();

    const leaving = one('.burni-field__error');
    const said = [
      leaving.getAttribute('role'),
      leaving.id,
      leaving.getAttribute('aria-hidden'),
    ];

    await expect.poll(() => {
      return all('.burni-field__error').length;
    }).toBe(0);

    const { height: closed } = one(ROOT).getBoundingClientRect();

    expect(alerts).toHaveLength(1);

    expect(said).toEqual([
      null,
      '',
      'true',
    ]);

    expect(open).toBeGreaterThan(closed);
  });

  it('trade a hint for an error without a jump', async () => {
    await draw({ hint: 'In full' });

    const { height: before } = one(ROOT).getBoundingClientRect();
    const heights: number[] = [];

    await draw({ error: 'Too short' });

    await expect.poll(() => {
      const { height } = one(ROOT).getBoundingClientRect();

      heights.push(Math.abs(height - before));

      return all('.burni-field__hint').length;
    }, { interval: 16 }).toBe(0);

    const jump = Math.max(...heights);

    expect(jump).toBeLessThan(2);
  });

  it('fade a disabled field once inside a disabled set', async () => {
    await stage.draw(
      <Fieldset label="Report" disabled>
        <Input
          label="Name"
          value="Ada"
          onValueChange={vi.fn()}
          disabled
        />
      </Fieldset>,
    );

    const faded = [...styles('.burni-fieldset__body', 'opacity'), ...styles(SHELL, 'opacity')];

    expect(faded).toEqual(['0.5', '1']);
  });
});
