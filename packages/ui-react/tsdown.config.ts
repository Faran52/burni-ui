import { defineConfig } from 'tsdown';

/**
 * No StyleX plugin, and that is the point of the split. Every `stylex.create` call lives in
 * `@burni-ui/design` and was compiled there; the markup here only ever calls `stylex.props`, which is
 * a runtime merge of already-compiled objects. A binding for any other framework needs no more
 * build setup than this one.
 */
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  clean: true,
  // Every entry holds hooks, so a server component has to import it as client code.
  banner: { js: "'use client';" },
  fixedExtension: false,
  deps: { neverBundle: ['react', 'react-dom'] },
  alias: {
    '@components': './src/components/index.ts',
    '@composites': './src/components/composites',
    '@hooks': './src/hooks',
    '@internal': './src/components/internal',
    '@primitives': './src/components/primitives',
    '@utils': './src/utils',
  },
});
