/**
 * The kit is linted with LintelJS's layers.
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

interface CompilerOptions {
  readonly paths: Readonly<Record<string, readonly string[]>>;
}

interface Paths {
  readonly compilerOptions: CompilerOptions;
}

const TSCONFIG = 'packages/ui-react/tsconfig.json';

/**
 * Read from the tsconfig rather than restated here. The compiler already owns where an alias
 * points; a second copy in this file is one fact written twice, and they drift the first time one
 * of them is edited alone. `simple-import-sort` only needs the keys, so the values come along for
 * free and stay honest.
 */
const aliasMap = (): Readonly<Record<string, string>> => {
  const parsed: Paths = JSON.parse(readFileSync(TSCONFIG, 'utf8')) as Paths;
  const entries = Object.entries(parsed.compilerOptions.paths)
    .map(([key, targets]): [string, string] => {
      const target: string = targets[0] ?? '';

      const entry: [string, string] = [key, `packages/ui-react/${target.replace('./', '')}`];

      return entry;
    });

  return Object.fromEntries(entries);
};

const DROPPED_SHORTHANDS = [
  'animation',
  'background',
  'border',
  'borderBlock',
  'borderBlockEnd',
  'borderBlockStart',
  'borderBottom',
  'borderInline',
  'borderInlineEnd',
  'borderInlineStart',
  'borderLeft',
  'borderRight',
  'borderTop',
];

const shorthandLimits = DROPPED_SHORTHANDS
  .map((prop) => {
    const limit = {
      limit: null,
      reason: 'StyleX drops this shorthand with no error. Use the longhands.',
    };
    const entry: [string, typeof limit] = [prop, limit];

    return entry;
  });

const SHORTHAND_LIMITS = Object.fromEntries(shorthandLimits);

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
      '**/storybook-static/**',
      '**/node_modules/**',
      // Agent worktrees are whole copies of this repo, and linting them exhausts the heap.
      '**/.claude/**',
      // Generated from assets/svgs by scripts/buildIcons.ts.
      '**/iconRegistry.ts',
      // The script layer reads a page as TSX.
      '**/index.html',
      '**/website/src/generated/**',
      // Generated from the folder layout by scripts/buildStyles.ts.
      '**/ui/src/styles.ts',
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
   * in `@burni-ui/tokens` as a custom property the consumer can retheme.
   */
  {
    /*
     * A dynamic style is an arrow whose body is an object literal, and StyleX documents that
     * `{ return {} }` is not allowed: the compiler evaluates the literal and cannot follow a
     * block. The rule autofixes the one form that works into the one that breaks the build, and
     * its only option is `forceHoisted`, so there is nothing narrower than turning it off here.
     * Naming that literal first needs the same block, so `name-before-use` goes with it.
     */
    files: ['**/*.stylex.ts'],
    rules: {
      '@linteljs/prefer-arrow-functions': 'off',
      '@linteljs/name-before-use': 'off',
    },
  },

  {
    /*
     * Storybook renders a story's `render` as a component, so `useArgs` inside one is a hook in a
     * component. Both rules-of-hooks implementations only see that when the function is named and
     * capitalised, which is why Storybook's own docs write `render: function Render(args)`. The
     * arrow the autofix wants is the form the hook rules then reject.
     */
    files: ['**/*.stories.tsx'],
    rules: { '@linteljs/prefer-arrow-functions': 'off' },
  },

  {
    /*
     * TanStack Virtual hands back functions whose identity has to change as scroll state does, so
     * React Compiler skips the hook by design and the rule reporting that skip has nothing the
     * file can act on. Same call as ai-manager's virtualized timeline.
     */
    files: ['**/hooks/useWindow.ts'],
    rules: { 'react-hooks/incompatible-library': 'off' },
  },

  {
    // A scroller Safari will not focus takes tabIndex itself while it overflows: the rule's own docs.
    files: [
      '**/code-block/CodeBlock.tsx',
      '**/code-line/CodeLine.tsx',
      '**/diff/partials/DiffFileView.tsx',
      '**/prose/partials/ProseTable.tsx',
      '**/table/Table.tsx',
    ],
    rules: {
      'jsx-a11y-x/no-noninteractive-tabindex': ['error', {
        tags: ['pre', 'div'],
        roles: ['tabpanel'],
        allowExpressionValues: true,
      }],
    },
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
    /*
     * Compat reproduces lodash's coercions, so it is larger and slower, and its own docs send a
     * project that never had lodash to the core entry instead. Nothing here ever had lodash.
     */
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['es-toolkit/compat', 'es-toolkit/compat/*'],
          message: 'Use the core es-toolkit entry. Compat is the lodash migration path.',
        }],
      }],
    },
  },

  {
    /*
     * Three props is where a tag stops being scannable on one line, and a spread counts: the
     * inherited config only limited props once a tag was already broken, which left the choice
     * to whoever typed it.
     */
    files: ['**/*.tsx'],
    rules: {
      '@stylistic/jsx-max-props-per-line': ['error', {
        maximum: {
          single: 2,
          multi: 1,
        },
      }],
      /*
       * Any broken tag starts its props on a new line, including a one-prop tag broken by a
       * multiline value. The inherited `multiline-multiprop` left those with the prop on the tag
       * line and the closing bracket stranded below it.
       */
      '@stylistic/jsx-first-prop-new-line': ['error', 'multiline'],
    },
  },

  {
    /*
     * An augmentation is interface declaration merging, and rewriting it to a type alias replaces
     * the declaration it was meant to extend. The autofix did exactly that to the CSSProperties
     * augmentation and typechecking went red two files away.
     */
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/consistent-type-definitions': 'off',
      '@typescript-eslint/consistent-indexed-object-style': 'off',
    },
  },

  {
    files: ['**/*.stylex.ts', '**/*.tsx'],
    plugins: { '@stylexjs': stylex },
    rules: {
      '@stylexjs/valid-styles': ['error', {
        /*
         * An explicit ban, because the rule's own check does not reach these.
         * `allowRawCSSVars` defaults to true, so any value containing a `var()` skips validation
         * entirely, and almost every value in this kit contains one. `background: var(--muted)`
         * went through untouched and compiled to nothing at all.
         */
        propLimits: {
          ...SHORTHAND_LIMITS,
          // A corner in a token's length, which the SVG attribute cannot take.
          rx: {
            limit: 'string',
            reason: 'The corner of an SVG rect is a CSS length.',
          },
        },
      }],
      '@stylexjs/valid-shorthands': 'error',
      '@stylexjs/no-conflicting-props': 'error',
      '@stylexjs/no-unused': 'error',
    },
  },
];

export default config;
