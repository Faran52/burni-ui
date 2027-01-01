import { defineConfig } from 'vitest/config';

import base from './vitest.config.ts';

// Stryker runs the unit tests alone: a mutant per browser start would take days.
export default defineConfig({
  ...base,
  test: {
    globals: false,
    environment: 'happy-dom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['packages/*/src/**/*.test.{ts,tsx}'],
  },
});
