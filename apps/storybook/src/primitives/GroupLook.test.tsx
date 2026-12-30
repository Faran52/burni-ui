import {
  Button,
  ButtonGroup,
  type ButtonGroupProps,
  Checkbox,
  CheckboxGroup,
  Input,
  InputGroup,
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

const rects = (selector: string): DOMRect[] => {
  return all(selector)
    .map((element) => {
      return element.getBoundingClientRect();
    });
};

const drawButtons = async (props: Partial<ButtonGroupProps>): Promise<void> => {
  await stage.draw(
    <ButtonGroup label="Pages" {...props}>
      <Button>One</Button>
      <Button>Two</Button>
      <Button>Number three</Button>
    </ButtonGroup>,
  );
};

describe('ButtonGroup', () => {
  it.each([
    ['none', 0],
    ['xs', 4],
    ['sm', 8],
  ] as const)('sets its buttons apart by %s', async (gap, space) => {
    await drawButtons({ gap });

    const [first, second] = rects('button');

    expect((second?.left ?? 0) - (first?.right ?? 0)).toBeCloseTo(space, 0);
  });

  it('stacks its buttons to one width when it is vertical', async () => {
    await drawButtons({ orientation: 'vertical' });

    const [
      first,
      second,
      third,
    ] = rects('button');

    expect(second?.top).toBeGreaterThanOrEqual(first?.bottom ?? Infinity);
    expect(first?.width).toBe(third?.width);
  });

  it('lifts the focused one of a joined run, so its neighbour never covers the ring', async () => {
    await drawButtons({ gap: 'none' });
    await userEvent.tab();
    await userEvent.tab();

    const order = styles('button', 'z-index');

    expect(document.activeElement?.textContent).toBe('Two');

    expect(order).toEqual([
      'auto',
      '1',
      'auto',
    ]);

    const [isolation] = styles('.burni-button-group', 'isolation');

    expect(isolation).toBe('isolate');
  });
});

describe('CheckboxGroup', () => {
  it('sets its boxes one under another, and further in when something governs them', async () => {
    const boxes = (
      <>
        <Checkbox
          label="Mail"
          checked
          onCheckedChange={vi.fn()}
        />
        <Checkbox
          label="Text"
          checked
          onCheckedChange={vi.fn()}
        />
      </>
    );

    await stage.draw(
      <>
        <CheckboxGroup label="Plain">{boxes}</CheckboxGroup>
        <CheckboxGroup label="Nested" nested>{boxes}</CheckboxGroup>
      </>,
    );

    const [
      plain,
      under,
      nested,
    ] = rects('.burni-checkbox');

    expect((under?.top ?? 0) - (plain?.bottom ?? 0)).toBeCloseTo(10, 0);
    expect(nested?.left).toBeGreaterThan(plain?.left ?? Infinity);
  });
});

describe('InputGroup', () => {
  const ADDONS = '.burni-input-group__before, .burni-input-group__after';

  it.each(['sm', 'md'] as const)('lines its addons up with a %s field under its label', async (size) => {
    await stage.draw(
      <InputGroup
        label="Address"
        size={size}
        before="https://"
        after=".dev"
      >
        <Input
          label="Subdomain"
          size={size}
          value="burni"
          onValueChange={vi.fn()}
        />
      </InputGroup>,
    );

    const field = one('.burni-input__control').parentElement?.getBoundingClientRect();
    const [before, after] = rects(ADDONS);

    expect([before?.top, before?.bottom]).toEqual([field?.top, field?.bottom]);
    expect([after?.top, after?.bottom]).toEqual([field?.top, field?.bottom]);
  });

  it('keeps its addons on the line of the field when it has something to say', async () => {
    await stage.draw(
      <InputGroup
        label="Address"
        before="https://"
        after=".dev"
      >
        <Input
          label="Subdomain"
          value="burni"
          onValueChange={vi.fn()}
          hint="Shown to everyone"
          error="Taken already"
        />
      </InputGroup>,
    );

    const shell = one('.burni-field__shell').getBoundingClientRect();
    const tops = rects(ADDONS)
      .map((addon) => {
        return addon.top;
      });
    const [hint, error] = rects('.burni-field__hint, .burni-field__error');

    expect(tops).toEqual([shell.top, shell.top]);
    expect(hint?.top).toBe(shell.bottom + 5);
    expect(hint?.left).toBe(shell.left);
    expect(error?.top).toBeGreaterThanOrEqual(hint?.bottom ?? 0);
  });

  it('narrows the field, never the addons, where there is little room', async () => {
    stage.host().style.width = '140px';

    await stage.draw(
      <InputGroup
        label="Address"
        before="https://"
        after=".dev"
      >
        <Input
          label="Subdomain"
          hideLabel
          value="burni"
          onValueChange={vi.fn()}
        />
      </InputGroup>,
    );

    const group = one('.burni-input-group');
    const cut = all(ADDONS)
      .filter((addon) => {
        return addon.scrollWidth > addon.clientWidth;
      });

    expect(group.scrollWidth).toBe(140);
    expect(cut).toEqual([]);
  });
});
