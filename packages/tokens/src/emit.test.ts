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
