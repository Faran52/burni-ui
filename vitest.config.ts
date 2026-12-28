import styleX from '@stylexjs/rollup-plugin';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const at = (relative: string): string => {
  return new URL(relative, import.meta.url).pathname;
};

// Tests run the source of @linteljs/design, and `stylex.create` is a stub that throws until compiled.
export default defineConfig({
  plugins: [
    react(),
    styleX({
      fileName: 'test-styles.css',
      // StyleX resolves a marker's module itself, before Vite's paths apply.
      aliases: { '@internal/*': at('packages/ui/src/components/internal/*') },
    }),
  ],
  test: {
    coverage: {
      provider: 'v8',
      include: ['packages/*/src/**/*.{ts,tsx}'],
      thresholds: { 100: true },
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
    // `ui` and `ui-react` both own an `@utils` and an `@internal`, so each file reads its own tsconfig.
    tsconfigPaths: true,
    // Source, not the build, so coverage counts what a story or a component runs.
    alias: [
      {
        find: /^@linteljs\/design-tokens$/,
        replacement: at('packages/tokens/src/index.ts'),
      },
      {
        find: /^@linteljs\/design$/,
        replacement: at('packages/ui/src/index.ts'),
      },
      {
        find: /^@linteljs\/design-react$/,
        replacement: at('packages/ui-react/src/index.ts'),
      },
    ],
  },
});
