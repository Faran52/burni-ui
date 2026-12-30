import { composeStories } from '@storybook/react-vite';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import * as disclosureStories from './data-display/DisclosureCard.stories.tsx';
import * as emptyStories from './data-display/EmptyState.stories.tsx';
import * as segmentedStories from './inputs/SegmentedControl.stories.tsx';
import * as sliderStories from './inputs/Slider.stories.tsx';
import * as switchStories from './inputs/Switch.stories.tsx';
import * as cardStories from './layout/Card.stories.tsx';
import * as dialogStories from './overlays/Dialog.stories.tsx';
import * as popoverStories from './overlays/Popover.stories.tsx';

const { Interactive } = composeStories(cardStories);
const { Playground: Disclosure } = composeStories(disclosureStories);
const { Playground: Empty } = composeStories(emptyStories);
const { Open: OpenPopover } = composeStories(popoverStories);
const { Playground: Segmented, Static } = composeStories(segmentedStories);
const { Playground: Slider } = composeStories(sliderStories);
const { Playground: Switch } = composeStories(switchStories);
const { Open: OpenDialog } = composeStories(dialogStories);

const PAINTED = [
  undefined,
  '::before',
  '::after',
];

const elementAt = (selector: string): Element => {
  const element = document.querySelector(selector);

  if (element === null) {
    throw new Error(`The story drew no ${selector}.`);
  }

  return element;
};

const styleOf = (selector: string): CSSStyleDeclaration => {
  const element = elementAt(selector);

  return getComputedStyle(element);
};

// The token as the browser resolves it.
const faint = (): string => {
  const probe = document.body.appendChild(document.createElement('i'));

  probe.style.color = 'var(--faint)';

  const { color } = getComputedStyle(probe);

  probe.remove();

  return color;
};

// The class of everything that blurs what is behind it, pseudo-elements included.
const glass = (): string[] => {
  const elements = [...document.body.querySelectorAll('[class*="burni-"]')];

  return elements
    .filter((element) => {
      return PAINTED
        .some((pseudo) => {
          const {
            backdropFilter,
            content,
            display,
          } = getComputedStyle(element, pseudo);
          const painted = display !== 'none' && (pseudo === undefined || content !== 'none');

          return painted && backdropFilter !== 'none';
        });
    })
    .map((element) => {
      return element.className;
    });
};

const SURFACES = [
  ['Card', Interactive],
  ['DisclosureCard', Disclosure],
  ['EmptyState', Empty],
  ['Popover', OpenPopover],
  ['SegmentedControl', Segmented],
  ['a still SegmentedControl', Static],
  ['Slider', Slider],
  ['Dialog', OpenDialog],
] as const;

describe('the flat tier', () => {
  it.each(SURFACES)('draws %s with no glass in it', async (_, story) => {
    await story.run({ globals: { tier: 'flat' } });

    const blurred = glass();

    expect(blurred).toEqual([]);
  });

  it('is not flat by accident: the chrome tier does draw glass', async () => {
    await OpenDialog.run({ globals: { tier: 'chrome' } });

    const blurred = glass();

    expect(blurred).not.toEqual([]);
  });

  it('rings a switch that is on rather than lighting it', async () => {
    const shadowIn = async (tier: string): Promise<string> => {
      await Switch.run({
        args: {
          ...Switch.args,
          checked: true,
        },
        globals: { tier },
      });

      return styleOf('.burni-switch__rail[data-state="checked"]').boxShadow;
    };

    const chrome = await shadowIn('chrome');
    const flat = await shadowIn('flat');

    expect(flat).toMatch(/0px 0px 0px 1px inset$/);
    expect(flat).not.toBe(chrome);
  });

  it.each([
    [
      'sliding',
      Segmented,
      '[data-part="indicator"]',
    ],
    [
      'still',
      Static,
      '.burni-segmented__option[data-state="checked"]',
    ],
  ] as const)('lays the %s selection of a SegmentedControl flush', async (_, story, selector) => {
    await story.run({ globals: { tier: 'flat' } });

    const { boxShadow } = styleOf(selector);

    expect(boxShadow).toBe('none');
  });

  it('cuts a popup arrow from the same paper as its panel, and covers the ring under it', async () => {
    await OpenPopover.run({ globals: { tier: 'flat' } });

    const panel = styleOf('[data-scope="popover"][data-part="content"]');
    const tip = styleOf('.burni-popup__arrow-tip');

    expect(tip.backgroundColor).toBe(panel.backgroundColor);
    expect(tip.clipPath).toContain('3px');
  });

  it('rings an interactive Card under the pointer rather than raising it', async () => {
    await Interactive.run({ globals: { tier: 'flat' } });

    const card = elementAt('.burni-card');

    await userEvent.hover(card);

    await expect.poll(() => {
      return getComputedStyle(card).boxShadow;
    }).toMatch(/^rgb\(\d+, \d+, \d+\) 0px 0px 0px 1px inset$/);
  });
});

it.each(['chrome', 'flat'])('dims a disabled SegmentedControl on %s and keeps its fill', async (tier) => {
  const { Disabled } = composeStories(segmentedStories);

  await Segmented.run({ globals: { tier } });

  const fill = styleOf('[data-part="indicator"]').backgroundColor;

  await Disabled.run({ globals: { tier } });

  const root = styleOf('.burni-segmented');
  const thumb = styleOf('[data-part="indicator"]');
  const labels = [...document.querySelectorAll('.burni-segmented__option')]
    .map((option) => {
      return getComputedStyle(option).color;
    });
  const colours = new Set(labels);

  expect(colours).toEqual(new Set([faint()]));
  expect(root.opacity).toBe('1');
  expect(thumb.opacity).toBe('1');
  expect(thumb.backgroundColor).toBe(fill);
});

it('turns the mark of a horizontal DisclosureCard when it opens', async () => {
  const { Horizontal } = composeStories(disclosureStories);

  await Horizontal.run();

  const mark = elementAt('.burni-dcard__mark');
  const closed = getComputedStyle(mark).rotate;

  await userEvent.click(page.getByRole('button'));

  await expect.poll(() => {
    return getComputedStyle(mark).rotate;
  }).not.toBe(closed);
});
