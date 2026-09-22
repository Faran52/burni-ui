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
import stylex from '@stylexjs/eslint-plugin';

interface Paths {
  readonly compilerOptions: { readonly paths: Readonly<Record<string, readonly string[]>> };
}

const TSCONFIG = 'packages/ui/tsconfig.json';

/**
 * Read from the tsconfig rather than restated here. The compiler already owns where an alias
 * points; a second copy in this file is one fact written twice, and they drift the first time one
 * of them is edited alone. `simple-import-sort` only needs the keys, so the values come along for
 * free and stay honest.
 */
const aliasMap = (): Readonly<Record<string, string>> => {
  const parsed: Paths = JSON.parse(readFileSync(TSCONFIG, 'utf8')) as Paths;
  const entries = Object.entries(parsed.compilerOptions.paths).map(([key, targets]) => {
    const target: string = targets[0] ?? '';

    return [key, `packages/ui/${target.replace('./', '')}`] as const;
  });

  return Object.fromEntries(entries);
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

  /**
   * `valid-styles` is the guard against the worst failure mode this package has: StyleX drops
   * `background`, `border` and `animation` from the output with no error at all, so a component
   * typechecks, builds, lints and ships with no fill.
   *
   * It also refuses a value read from a module constant, which the compiler resolves perfectly
   * well. That is a good accident: a shadow shared by four variants is a role, and a role belongs
   * in `@linteljs/tokens` as a custom property the consumer can retheme.
   */
  {
    /*
     * A dynamic style is an arrow whose body is an object literal, and StyleX documents that
     * `{ return {} }` is not allowed: the compiler evaluates the literal and cannot follow a
     * block. The rule autofixes the one form that works into the one that breaks the build, and
     * its only option is `forceHoisted`, so there is nothing narrower than turning it off here.
     */
    files: ['**/*.stylex.ts'],
    rules: { '@linteljs/prefer-arrow-functions': 'off' },
  },

  {
    /*
     * Barrels are written in file order and one export per component, so they are already sorted
     * by construction and the rule has nothing to do here. It is off because it also treats a
     * blank line as a group boundary, and these read better with one export per paragraph.
     */
    files: ['**/index.ts'],
    rules: { 'simple-import-sort/exports': 'off' },
  },

  {
    files: ['**/*.stylex.ts', '**/*.tsx'],
    plugins: { '@stylexjs': stylex },
    rules: {
      '@stylexjs/valid-styles': 'error',
      '@stylexjs/valid-shorthands': 'error',
      '@stylexjs/no-conflicting-props': 'error',
      '@stylexjs/no-unused': 'error',
    },
  },
];

export default config;
