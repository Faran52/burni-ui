// A file goes to the first part matching it, so each part excludes every earlier one.
const PARTS = {
  'tokens-design': ['packages/{tokens,ui}/src/**/*.{ts,tsx}'],
  'inputs-a': ['packages/ui-react/src/components/inputs/[A-F]*/**/*.{ts,tsx}'],
  'inputs-b': ['packages/ui-react/src/components/inputs/**/*.{ts,tsx}'],
  'data-display': ['packages/ui-react/src/components/data-display/**/*.{ts,tsx}'],
  'navigation-overlays': ['packages/ui-react/src/components/{navigation,overlays}/**/*.{ts,tsx}'],
  'rest': ['packages/*/src/**/*.{ts,tsx}'],
};

const partNames = Object.keys(PARTS);
const part = process.env.STRYKER_PART ?? '';

if (part !== '' && !partNames.includes(part)) {
  throw new Error(`STRYKER_PART "${part}" is not one of ${partNames.join(', ')}.`);
}

const chosen = part === '' ? partNames : [part];
const mutated = chosen
  .flatMap((name) => {
    return PARTS[name];
  });
const earlier = partNames
  .slice(0, part === '' ? 0 : partNames.indexOf(part))
  .flatMap((name) => {
    return PARTS[name];
  })
  .map((glob) => {
    return `!${glob}`;
  });

const config = {
  packageManager: 'pnpm',
  testRunner: 'vitest',
  // pnpm's strict layout keeps the runner out of Stryker's own node_modules, so scanning misses it.
  plugins: ['@stryker-mutator/vitest-runner', './strykerStylex.mjs'],
  ignorers: ['stylex'],
  vitest: { configFile: 'vitest.audit.config.ts' },
  reporters: [
    'json',
    'clear-text',
    'progress',
  ],
  coverageAnalysis: 'perTest',
  ignorePatterns: [
    'apps',
    'dist',
    'storybook-static',
    'coverage',
    '.vitest',
    '.claude',
  ],
  mutate: [
    ...mutated,
    ...earlier,
    '!**/*.test.*',
    '!**/*.stylex.ts',
    '!**/index.ts',
    '!**/styles.ts',
    '!**/react.d.ts',
    '!**/*.d.ts',
  ],
  timeoutMS: 60_000,
};

export default config;
