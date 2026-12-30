import {
  Field,
  Fieldset,
  type FieldsetProps,
  Input,
  Listbox,
  RadioGroup,
  Slider,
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

const BODY = '.burni-fieldset__body';

const RANGES = [
  {
    value: 'day',
    label: 'Day',
  },
  {
    value: 'week',
    label: 'Week',
  },
];

const draw = async (props: Partial<FieldsetProps> = {}): Promise<void> => {
  await stage.draw(
    <form>
      <Fieldset label="Report" {...props}>
        <Input
          label="Name"
          name="name"
          value="Weekly"
          onValueChange={vi.fn()}
        />
        <Slider
          label="Length"
          name="length"
          value={40}
          onValueChange={vi.fn()}
        />
        <RadioGroup
          label="Range"
          name="range"
          options={RANGES}
          value="day"
          onValueChange={vi.fn()}
        />
        <Listbox
          label="Days"
          options={RANGES}
          value={[]}
          onValueChange={vi.fn()}
        />
        <Field label="Accent">
          {(control) => {
            return (
              <input
                type="color"
                name="accent"
                {...control}
              />
            );
          }}
        </Field>
      </Fieldset>
      <button type="submit">Send</button>
    </form>,
  );
};

const posted = (): string[] => {
  const [form] = document.querySelectorAll('form');
  const data = new FormData(form);

  const names = Array.from(data.keys());

  return names;
};

// What the eye gets, since one faded box in another fades twice.
const shown = (selector: string): number => {
  let opacity = 1;
  let element: Element | null = one(selector);

  while (element !== null) {
    opacity *= Number(getComputedStyle(element).opacity);
    element = element.parentElement;
  }

  return opacity;
};

const gapBelow = (above: string, below: string): number => {
  const { bottom } = one(above).getBoundingClientRect();
  const { top } = one(below).getBoundingClientRect();

  return top - bottom;
};

describe('Fieldset', () => {
  it('sets its name above its fields, with nothing of the browser’s box', async () => {
    await draw();

    const [border] = styles('.burni-fieldset', 'border-top-width');
    const { left } = one('.burni-fieldset').getBoundingClientRect();
    const { left: inner } = one(BODY).getBoundingClientRect();
    const gap = gapBelow('.burni-fieldset__legend', BODY);

    expect(border).toBe('0px');
    expect(inner).toBe(left);
    expect(gap).toBeGreaterThanOrEqual(0);
  });

  it('puts its hint and its error under the fields, each on its own line', async () => {
    await draw({
      hint: 'Sent on Monday',
      error: 'Pick a day',
    });

    const hint = '.burni-field__hint';
    const error = '.burni-field__error';

    const first = gapBelow(BODY, hint);
    const second = gapBelow(hint, error);

    expect(first).toBeCloseTo(10, 1);
    expect(second).toBeCloseTo(10, 1);
  });

  it('posts what is inside it, until it is disabled', async () => {
    await draw();

    const before = posted();

    await draw({ disabled: true });

    const after = posted();

    expect(before).toEqual([
      'name',
      'length',
      'range',
      'accent',
    ]);

    expect(after).toEqual([]);
  });

  it('fades every field once when it is disabled, and lets no pointer in', async () => {
    const parts = [
      '.burni-input__control',
      '.burni-slider__thumb',
      '.burni-radio-group__option',
      '.burni-listbox__content',
      'input[type="color"]',
    ];

    await draw();

    const calm = parts.map(shown);

    await draw({ disabled: true });

    await still(BODY);

    const faded = parts.map(shown);
    const [events] = styles('.burni-slider', 'pointer-events');

    expect(calm).toEqual(parts
      .map(() => {
        return 1;
      }));

    expect(faded).toEqual(parts
      .map(() => {
        return 0.5;
      }));

    expect(events).toBe('none');
  });

  it('fades once when a set inside it is disabled too', async () => {
    await stage.draw(
      <Fieldset label="Report" disabled>
        <Fieldset label="Days" disabled>
          <Input
            label="Name"
            value="Weekly"
            onValueChange={vi.fn()}
          />
        </Fieldset>
      </Fieldset>,
    );

    const opacity = shown('.burni-input__control');
    const bodies = all(BODY);

    expect(bodies).toHaveLength(2);
    expect(opacity).toBe(0.5);
  });

  it('keeps the keyboard out of every field that could be changed', async () => {
    await draw({ disabled: true });
    await userEvent.tab();

    // A listbox stays in reach so that it can be read, as it does when it is disabled itself.
    const list = document.activeElement?.className;

    await userEvent.tab();

    const next = document.activeElement?.textContent;

    expect(list).toContain('burni-listbox__content');
    expect(next).toBe('Send');
  });
});

describe('Field', () => {
  it('stacks its label, the control and its notes, and marks a required one', async () => {
    await stage.draw(
      <Field
        label="Accent"
        hint="For links"
        error="Too pale"
        required
      >
        {(control) => {
          return <input type="color" {...control} />;
        }}
      </Field>,
    );

    const [label] = styles('.burni-field__label', 'color');
    const [mark] = styles('.burni-field__required', 'color');
    const [error] = styles('.burni-field__error', 'color');
    const top = gapBelow('.burni-field__label', 'input[type="color"]');
    const middle = gapBelow('input[type="color"]', '.burni-field__hint');
    const bottom = gapBelow('.burni-field__hint', '.burni-field__error');

    expect(mark).toBe(error);
    expect(mark).not.toBe(label);

    expect([
      top,
      middle,
      bottom,
    ]).toEqual([
      5,
      5,
      5,
    ]);
  });
});
