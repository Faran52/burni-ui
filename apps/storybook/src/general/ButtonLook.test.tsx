import {
  Button,
  type ButtonProps,
  Material,
} from '@burni-ui/react';
import {
  afterEach,
  describe,
  expect,
  it,
} from 'vitest';
import { cdp, userEvent } from 'vitest/browser';

import {
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const BUTTON = '.burni-button';
const LABEL = '.burni-button__label';
const BUSY = '.burni-button__busy';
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

const setMotion = async (value: 'reduce' | ''): Promise<void> => {
  const features = [
    {
      name: 'prefers-reduced-motion',
      value,
    },
  ];

  await cdp().send('Emulation.setEmulatedMedia', { features });
};

const hoverAt = async (x: number, y: number): Promise<void> => {
  const position = {
    x,
    y,
  };

  await userEvent.hover(one(BUTTON), { position });
  await still(BUTTON);
};

const glow = (): string | undefined => {
  return styles(BUTTON, '--burni-glow')[0];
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

afterEach(async () => {
  await setMotion('');
});

describe('Button', () => {
  it('lights where the pointer is, and goes out when it leaves', async () => {
    await draw({ variant: 'primary' });

    const rest = glow();

    await hoverAt(10, 8);

    const lit = glow();
    const [near] = styles(BUTTON, 'background-image');

    await hoverAt(30, 20);

    const [far] = styles(BUTTON, 'background-image');

    await userEvent.unhover(one(BUTTON));
    await still(BUTTON);

    const left = glow();

    expect(rest).toBe('rgba(0, 0, 0, 0)');
    expect(lit).not.toBe(rest);
    expect(near).toContain('at 10px 8px');
    expect(far).toContain('at 30px 20px');
    expect(left).toBe(rest);
  });

  it('lights no ghost and nothing flat, and stays dark for reduced motion', async () => {
    await draw({ variant: 'ghost' });
    await hoverAt(10, 8);

    const [ghost] = styles(BUTTON, 'background-image');
    const { cssText: untouched } = one(BUTTON).style;

    await draw({ variant: 'primary' }, 'flat');
    await hoverAt(12, 8);

    const [flat] = styles(BUTTON, 'background-image');

    await setMotion('reduce');
    await draw({ variant: 'subtle' });
    await hoverAt(14, 8);

    const reduced = glow();

    expect([ghost, flat]).toEqual(['none', 'none']);
    expect(untouched).toBe('');
    expect(reduced).toBe('rgba(0, 0, 0, 0)');
  });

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

    await still(BUTTON);

    const { offsetWidth: busy } = one(BUTTON);
    const [opacity] = styles(BUTTON, 'opacity');

    expect([small, usual]).toEqual([28, 36]);
    expect(size).toBe('sm');
    expect(busy).toBe(idle);
    expect(opacity).toBe('0.55');
  });

  it('fades its label and its spinner past each other, and opens busy without a move', async () => {
    const moving = (selector: string): number => {
      return one(selector).getAnimations().length;
    };

    await draw({ busy: true });

    const opened = [moving(LABEL), moving(BUSY)];

    await draw({ busy: false });

    const back = [moving(LABEL), moving(BUSY)];

    await still(`${BUTTON}, ${LABEL}, ${BUSY}`);

    const [visibility] = styles(BUSY, 'visibility');
    const [label] = styles(LABEL, 'opacity');

    await stage.draw(null);
    await draw();
    await draw({ busy: true });

    const entering = [moving(LABEL), moving(BUSY)];

    expect(opened).toEqual([0, 0]);
    expect(back).toEqual([1, 2]);
    expect([visibility, label]).toEqual(['hidden', '1']);
    expect(entering).toEqual([1, 1]);
  });
});

it('looks and measures the same as a link', async () => {
  await draw({ variant: 'primary' });

  const { width, height } = one(BUTTON).getBoundingClientRect();
  const look = lookOf();

  await stage.draw(<Button variant="primary" href="#docs">Save</Button>);

  const link = one(BUTTON).getBoundingClientRect();
  const [line] = styles(BUTTON, 'text-decoration-line');
  const linkLook = lookOf();

  expect(one(BUTTON).tagName).toBe('A');
  expect([link.width, link.height]).toEqual([width, height]);
  expect(linkLook).toBe(look);
  expect(line).toBe('none');
});
