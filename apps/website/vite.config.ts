import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative, so the build works at any path: GitHub Pages serves it under /burni-ui/.
export default defineConfig({
  base: './',
  plugins: [react()],
});
