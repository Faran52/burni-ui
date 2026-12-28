import styleX from '@stylexjs/rollup-plugin';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const at = (relative: string): string => {
  return new URL(relative, import.meta.url).pathname;
};

/*
 * StyleX compiles in @linteljs/design and nowhere else, so a test importing that package's build needs
 * no compiler. A test importing its source does, because `stylex.create` is a stub that throws.
 */
export default defineConfig({
  plugins: [
    react(),
    styleX({
      fileName: 'test-styles.css',
      // StyleX resolves a marker's module itself, before the aliases below apply.
      aliases: { '@internal/*': at('packages/ui/src/components/internal/*') },
    }),
  ],
  test: {
    coverage: {
      provider: 'v8',
      include: ['packages/*/src/**/*.{ts,tsx}'],
      exclude: [
        '**/*.test.*',
        '**/*.stylex.ts',
        '**/index.ts',
        '**/styles.ts',
        '**/react.d.ts',
      ],
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'happy-dom',
          setupFiles: ['./vitest.setup.ts'],
          include: ['packages/*/src/**/*.test.{ts,tsx}'],
        },
      },
      {
        extends: true,
        // Stories in a real browser: layout, motion and accessibility that happy-dom cannot measure.
        test: {
          name: 'browser',
          include: ['apps/storybook/src/**/*.test.{ts,tsx}'],
          setupFiles: ['./apps/storybook/.storybook/vitest.setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
  resolve: {
    alias: [
      {
        find: /^@linteljs\/design-tokens$/,
        replacement: at('packages/tokens/src/index.ts'),
      },
      {
        find: /^@linteljs\/design-react$/,
        replacement: at('packages/ui-react/src/index.ts'),
      },
      {
        // Both packages have an `@internal`; only the one that compiles StyleX has style modules.
        find: /^@internal\/(.+\.stylex\.ts)$/,
        replacement: at('packages/ui/src/components/internal/$1'),
      },
      {
        find: '@types',
        replacement: at('packages/ui/src/types/index.ts'),
      },
      {
        find: '@hooks',
        replacement: at('packages/ui-react/src/hooks'),
      },
      {
        find: '@utils',
        replacement: at('packages/ui-react/src/utils'),
      },
      {
        find: '@internal',
        replacement: at('packages/ui-react/src/components/internal'),
      },
      {
        find: '@primitives',
        replacement: at('packages/ui-react/src/components/primitives'),
      },
      {
        find: '@composites',
        replacement: at('packages/ui-react/src/components/composites'),
      },
    ],
  },
});
