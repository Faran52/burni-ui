/**
 * The kit lints itself with LintelJS's own layers: a design system published under LintelJS that
 * did not hold to LintelJS's rules would be advertising against itself.
 *
 * Imported by subpath rather than from the barrel, which would load all six framework layers and
 * fail on the ones this repo has no plugins for.
 */
import { readFileSync } from 'node:fs';

import { base } from '@linteljs/eslint-config/base';
import { react } from '@linteljs/eslint-config/react';
import { typescript } from '@linteljs/eslint-config/typescript';
import { vitest } from '@linteljs/eslint-config/vitest';

const TSCONFIG = 'packages/ui/tsconfig.json';

interface Paths {
  readonly compilerOptions: { readonly paths: Readonly<Record<string, readonly string[]>> };
}

/**
 * Read from the tsconfig rather than restated here. The compiler already owns where an alias
 * points; a second copy in this file is one fact written twice, and they drift the first time one
 * of them is edited alone. `simple-import-sort` only needs the keys, so the values come along for
 * free and stay honest.
 */
const aliasMap = (): Readonly<Record<string, string>> => {
  const { compilerOptions } = JSON.parse(readFileSync(TSCONFIG, 'utf8')) as Paths;

  return Object.fromEntries(
    Object.entries(compilerOptions.paths).map(([key, [target]]) => {
      return [key, `packages/ui/${(target ?? '').replace('./', '')}`];
    }),
  );
};

const config = [
  // A rule that needs suppressing in a component is a rule that is wrong for components, and the
  // fix belongs in this file where the reason is visible.
  { linterOptions: { noInlineConfig: true } },

  ...base({
    aliases: aliasMap(),
    resolver: { project: 'packages/*/tsconfig.json' },
    ignores: [
      '**/dist/**',
      '**/coverage/**',
      '**/node_modules/**',
      // Generated from assets/svgs by scripts/buildIcons.ts.
      '**/iconRegistry.ts',
    ],
  }),

  ...typescript(),
  ...react(),
  ...vitest(),
];

export default config;
