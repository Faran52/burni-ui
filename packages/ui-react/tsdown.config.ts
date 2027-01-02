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
  unbundle: true,
  fixedExtension: false,
  // pnpm's own folder names are too long for a path on Windows.
  outputOptions: {
    entryFileNames: ({ name }) => {
      return `${name.replace(/^node_modules\/.+\/node_modules\//u, 'vendor/')}.js`;
    },
  },
  deps: {
    neverBundle: ['react', 'react-dom'],
    // Carries the fixes in patches/, which an app that installs this package would not get.
    alwaysBundle: ['@zag-js/color-picker', '@zag-js/date-picker'],
  },
  alias: {
    '@components': './src/components',
    '@hooks': './src/hooks',
    '@internal': './src/components/internal',
    '@utils': './src/utils',
  },
});
