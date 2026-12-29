import { DisclosureCard, Material } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const TONES = [
  'neutral',
  'warn',
  'error',
] as const;
const ORIENTATIONS = ['vertical', 'horizontal'] as const;

const STATES = [false, true] as const;

const card = (): DOMStringMap => {
  return one('.burni-dcard').dataset;
};

describe('a tone', () => {
  it('colours the card, its icon and its figure, and neutral takes none', async () => {
    const surfaces: (string | undefined)[] = [];
    const icons: (string | undefined)[] = [];
    const figures: (string | undefined)[] = [];
    const flags: (string | undefined)[] = [];

    for (const tone of TONES) {
      await stage.draw(
        <DisclosureCard
          key={tone}
          tone={tone}
          summary="Run"
          icon={<svg width={12} height={12} />}
          meta="2s"
        >
          Body
        </DisclosureCard>,
      );

      const [surface] = styles('.burni-dcard', 'background-color');
      const [icon] = styles('.burni-dcard__icon', 'color');
      const [figure] = styles('.burni-dcard__meta', 'color');
      const { tone: flag } = card();

      surfaces.push(surface);
      icons.push(icon);
      figures.push(figure);
      flags.push(flag);
    }

    const [
      neutral,
      warn,
      error,
    ] = figures;
    const apart = [surfaces, icons]
      .map((colors) => {
        return new Set(colors).size;
      });

    expect(apart).toEqual([3, 3]);
    expect(warn).toBe(error);
    expect(warn).not.toBe(neutral);

    expect(flags).toEqual([
      undefined,
      'warn',
      'error',
    ]);
  });
});

describe('a card', () => {
  it('stays as its owner says, however often it is pressed', async () => {
    await stage.draw(<DisclosureCard summary="Run" open>Body</DisclosureCard>);
    await userEvent.click(one('.burni-dcard__trigger'));

    const { open } = card();

    expect(open).toBe('');
  });

  it('draws no icon and no figure it was not given', async () => {
    await stage.draw(<DisclosureCard summary="Run">Body</DisclosureCard>);

    const extras = all('.burni-dcard__icon, .burni-dcard__meta');

    expect(extras).toHaveLength(0);
  });

  it('is opaque on a flat surface and glass on any other', async () => {
    await stage.draw(<DisclosureCard summary="Run">Body</DisclosureCard>);

    const [glass] = styles('.burni-dcard', 'backdrop-filter');

    await stage.draw(
      <Material key="flat" tier="flat">
        <DisclosureCard summary="Run">Body</DisclosureCard>
      </Material>,
    );

    const [flat] = styles('.burni-dcard', 'backdrop-filter');

    expect(glass).not.toBe('none');
    expect(flat).toBe('none');
  });
});

describe('an orientation', () => {
  it('fills its container when it stands, and only its own width on its side', async () => {
    await stage.draw(<DisclosureCard summary="Run">Body</DisclosureCard>);

    const { offsetWidth: standing } = one('.burni-dcard');
    const [row] = styles('.burni-dcard__trigger', 'flex-direction');

    await stage.draw(
      <DisclosureCard
        key="side"
        summary="Run"
        orientation="horizontal"
      >
        Body
      </DisclosureCard>,
    );

    const { offsetWidth: side } = one('.burni-dcard');

    expect(standing).toBe(600);
    expect(row).toBe('row');
    expect(side).toBeLessThan(60);
  });

  it('turns its mark four ways, one for each way it can stand', async () => {
    const turns: (string | undefined)[] = [];

    for (const orientation of ORIENTATIONS) {
      for (const open of STATES) {
        await stage.draw(
          <DisclosureCard
            key={`${orientation}-${String(open)}`}
            orientation={orientation}
            defaultOpen={open}
            summary="Run"
          >
            Body
          </DisclosureCard>,
        );

        const [turn] = styles('.burni-dcard__mark', 'rotate');

        turns.push(turn);
      }
    }

    expect(turns).toEqual([
      '0deg',
      '180deg',
      '-90deg',
      '90deg',
    ]);
  });

  it('opens downwards when it stands, and sideways when it is on its side', async () => {
    const grown: string[] = [];

    for (const orientation of ORIENTATIONS) {
      await stage.draw(
        <DisclosureCard
          key={orientation}
          orientation={orientation}
          summary="Run"
          meta="2s"
        >
          A body with some width
        </DisclosureCard>,
      );

      const { offsetWidth: width, offsetHeight: height } = one('.burni-dcard');

      await userEvent.click(one('.burni-dcard__trigger'));

      await expect.poll(() => {
        return styles('.burni-dcard__panel', 'opacity');
      }).toEqual(['1']);

      const { offsetWidth, offsetHeight } = one('.burni-dcard');

      grown.push(`${String(offsetWidth > width)} ${String(offsetHeight > height)}`);
    }

    expect(grown).toEqual(['false true', 'true false']);
  });

  it('reads down its side, and says which way it stands and whether it is open', async () => {
    await stage.draw(<DisclosureCard summary="Run" meta="2s">Body</DisclosureCard>);

    const upright = styles('.burni-dcard__summary, .burni-dcard__meta', 'writing-mode');
    const { orientation: standing, open: shut } = card();
    const [upRule] = styles('.burni-dcard__body', 'box-shadow');

    await stage.draw(
      <DisclosureCard
        key="side"
        summary="Run"
        meta="2s"
        orientation="horizontal"
        defaultOpen
      >
        Body
      </DisclosureCard>,
    );

    const side = styles('.burni-dcard__summary, .burni-dcard__meta', 'writing-mode');
    const { orientation, open } = card();
    const [sideRule] = styles('.burni-dcard__body', 'box-shadow');
    const [direction] = styles('.burni-dcard__trigger', 'flex-direction');

    expect(upright).toEqual(['horizontal-tb', 'horizontal-tb']);
    expect(side).toEqual(['vertical-rl', 'vertical-rl']);
    expect([standing, orientation]).toEqual([undefined, 'horizontal']);
    expect([shut, open]).toEqual([undefined, '']);
    expect(sideRule).not.toBe(upRule);
    expect(direction).toBe('column');
  });

  it('keeps its mark from a reader, who hears the button say it', async () => {
    await stage.draw(<DisclosureCard summary="Run">Body</DisclosureCard>);

    const hidden = one('.burni-dcard__mark').getAttribute('aria-hidden');
    const expanded = one('.burni-dcard__trigger').getAttribute('aria-expanded');

    expect(hidden).toBe('true');
    expect(expanded).toBe('false');
  });
});
