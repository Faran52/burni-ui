import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  clean: true,
  external: ['react', 'react-dom'],
  alias: {
    '@types': './src/types.ts',
    '@utils': './src/utils',
    '@internal': './src/components/internal',
    '@primitives': './src/components/primitives',
    '@composites': './src/components/composites',
  },
});
