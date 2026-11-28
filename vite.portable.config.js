import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  build: {
    outDir: 'dist-portable',
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false
  }
});
