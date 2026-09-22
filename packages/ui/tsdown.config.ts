import styleX from '@stylexjs/rollup-plugin';
import { defineConfig } from 'tsdown';

/**
 * The StyleX plugin is not optional. `stylex.create()` in the runtime package is a stub that
 * throws unless a compiler has already replaced it, so a build without this ships a package that
 * cannot be imported: raw `stylex.create` calls in the bundle and a stylesheet with no styles.
 *
 * It runs here and nowhere else. Every style in the kit is compiled in this package, so a binding
 * consumes class names rather than a compiler.
 */
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  clean: true,
  fixedExtension: false,
  plugins: [styleX({ fileName: 'styles.css' })],
  alias: {
    '@types': './src/types/index.ts',
    '@utils': './src/utils',
    '@internal': './src/components/internal',
    '@primitives': './src/components/primitives',
    '@composites': './src/components/composites',
  },
});
