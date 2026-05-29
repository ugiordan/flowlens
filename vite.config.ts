import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'FlowLens',
      fileName: 'flowlens',
      formats: ['es', 'iife'],
    },
  },
  server: {
    port: 9000,
  },
});
