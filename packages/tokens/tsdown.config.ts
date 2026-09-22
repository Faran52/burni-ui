import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  // `type: module` already says what a .js file is, so the extension does not have to.
  fixedExtension: false,
  dts: true,
  clean: true,
});
