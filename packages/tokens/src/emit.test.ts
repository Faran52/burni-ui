import {
  mkdtempSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { colour } from './colour.ts';
import { emitCss, writeCss } from './emit.ts';
import { light } from './light.ts';
import { motionCss } from './motion.ts';
import { scale } from './scale.ts';

describe('emitCss', () => {
  it('declares every role once, on the root', () => {
    const roles = {
      ...colour,
      ...scale,
      ...motionCss,
    };
    const [root = ''] = emitCss().split('[data-material="flat"]');
    const missing = Object.entries(roles)
      .filter(([name, value]) => {
        return root.split(`\n  --${name}: ${value};`).length !== 2;
      });

    expect(missing).toStrictEqual([]);
  });

  it('gives the flat material a well edge of its own', () => {
    const [, flat] = emitCss().split('[data-material="flat"]');

    expect(flat).toContain('--sink-edge: inset 0 0 0 1px var(--input);');
  });

  it('counts padding and edge in the size of every part, on a page with no reset', () => {
    const css = emitCss();

    expect(css).toContain(':where([class*="burni-"]),');
    expect(css).toContain('box-sizing: border-box;');
  });
});

// Relative luminance, as WCAG 2 has it.
const luminance = (hex: string): number => {
  const [
    red = 0,
    green = 0,
    blue = 0,
  ] = [
    1,
    3,
    5,
  ]
    .map((start) => {
      const digits = hex.slice(start, start + 2);
      const channel = Number.parseInt(digits, 16) / 255;

      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });

  return (0.2126 * red) + (0.7152 * green) + (0.0722 * blue);
};

const contrast = (ink: string, paper: string): number => {
  const [dark = 0, bright = 0] = [luminance(ink), luminance(paper)]
    .toSorted((a, b) => {
      return a - b;
    });

  return (bright + 0.05) / (dark + 0.05);
};

describe.each([
  ['dark', colour],
  ['light', {
    ...colour,
    ...light,
  }],
] as const)('the %s theme', (_, theme) => {
  it.each([
    'foreground',
    'foreground-2',
    'muted-foreground',
  ] as const)('can be read in %s on every surface that holds text', (ink) => {
    const papers = [
      theme.background,
      theme.sidebar,
      theme.card,
      theme.popover,
      theme.muted,
    ];
    const worst = Math.min(...papers
      .map((paper) => {
        const ratio = contrast(theme[ink], paper);

        return ratio;
      }));

    expect(worst).toBeGreaterThanOrEqual(4.5);
  });
});

describe('writeCss', () => {
  let folder = '';

  beforeEach(() => {
    const root = tmpdir();
    const prefix = join(root, 'burni-tokens-');

    folder = mkdtempSync(prefix);
  });

  afterEach(() => {
    rmSync(folder, { recursive: true });
  });

  it('writes the stylesheet into a folder that does not exist yet', () => {
    const file = join(folder, 'dist', 'tokens.css');

    writeCss(file);

    const written = readFileSync(file, 'utf8');
    const emitted = emitCss();

    expect(written).toBe(emitted);
  });
});
