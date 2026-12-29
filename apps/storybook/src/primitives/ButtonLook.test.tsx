import {
  Button,
  type ButtonProps,
  Material,
} from '@linteljs/design-react';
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

const BUTTON = '.ljd-button';
const TIERS = ['chrome', 'flat'] as const;
const VARIANTS = [
  'primary',
  'subtle',
  'destructive',
  'ghost',
] as const;

const draw = async (props: Partial<ButtonProps> = {}, tier: 'chrome' | 'flat' = 'chrome'): Promise<void> => {
  await stage.draw(
    <Material tier={tier}>
      <Button key={props.variant} {...props}>Save</Button>
    </Material>,
  );
};

const lookOf = (): string => {
  const looks = [
    'background-image',
    'background-color',
    'color',
  ]
    .map((property) => {
      return styles(BUTTON, property)[0];
    });

  return looks.join(' | ');
};

describe('Button', () => {
  it.each(TIERS)('looks different for each variant on %s', async (tier) => {
    const looks = new Set<string>();

    for (const variant of VARIANTS) {
      await draw({ variant }, tier);

      const look = lookOf();
      const { variant: flag } = one(BUTTON).dataset;

      looks.add(look);
      expect(flag).toBe(variant);
    }

    expect(looks.size).toBe(4);
  });

  it('is raised glass, except a ghost, and never on flat', async () => {
    const raised: string[] = [];

    for (const tier of TIERS) {
      for (const variant of VARIANTS) {
        await draw({ variant }, tier);

        const [image] = styles(BUTTON, 'background-image');
        const [blur] = styles(BUTTON, 'backdrop-filter');

        raised.push(`${String(image !== 'none')} ${String(blur !== 'none')}`);
      }
    }

    expect(raised).toEqual([
      'true true',
      'true true',
      'true true',
      'false false',
      'false false',
      'false false',
      'false false',
      'false false',
    ]);
  });

  it('reddens a ghost that destroys, and no other variant', async () => {
    await draw({ variant: 'ghost' });

    const quiet = lookOf();
    const { intent: unset } = one(BUTTON).dataset;

    await draw({
      variant: 'ghost',
      intent: 'destructive',
    });

    const warning = lookOf();
    const { intent } = one(BUTTON).dataset;

    await draw({ variant: 'subtle' });

    const subtle = lookOf();

    await draw({
      variant: 'subtle',
      intent: 'destructive',
    });

    const same = lookOf();

    expect(warning).not.toBe(quiet);
    expect(same).toBe(subtle);
    expect([unset, intent]).toEqual([undefined, 'destructive']);
  });

  it('has two sizes, and one width whether it is busy or not', async () => {
    await draw({ size: 'sm' });

    const { offsetHeight: small } = one(BUTTON);
    const { size } = one(BUTTON).dataset;

    await draw();

    const { offsetHeight: usual, offsetWidth: idle } = one(BUTTON);

    await draw({ busy: true });

    const { offsetWidth: busy } = one(BUTTON);
    const [opacity] = styles(BUTTON, 'opacity');

    expect([small, usual]).toEqual([28, 36]);
    expect(size).toBe('sm');
    expect(busy).toBe(idle);
    expect(opacity).toBe('0.55');
  });
});
