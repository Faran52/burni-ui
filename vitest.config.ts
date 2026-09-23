import styleX from '@stylexjs/rollup-plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/*
 * StyleX compiles in @linteljs/ui and nowhere else, so a test importing that package's build needs
 * no compiler. A test importing its source does, because `stylex.create` is a stub that throws.
 */
export default defineConfig({
  plugins: [react(), styleX({ fileName: 'test-styles.css' })],
  test: {
    environment: 'happy-dom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['packages/*/src/**/*.test.{ts,tsx}'],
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
  },
  resolve: {
    alias: {
      '@linteljs/tokens': new URL('packages/tokens/src/index.ts', import.meta.url).pathname,
      '@types': new URL('packages/ui/src/types/index.ts', import.meta.url).pathname,
      '@hooks': new URL('packages/ui-react/src/hooks', import.meta.url).pathname,
      '@utils': new URL('packages/ui-react/src/utils', import.meta.url).pathname,
      '@internal': new URL('packages/ui-react/src/components/internal', import.meta.url).pathname,
      '@primitives': new URL('packages/ui-react/src/components/primitives', import.meta.url).pathname,
      '@composites': new URL('packages/ui-react/src/components/composites', import.meta.url).pathname,
    },
  },
});
