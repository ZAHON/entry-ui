import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: 'jsdom',
    reporters: ['tree'],
    setupFiles: ['./vitest.setup.ts'],
  },
});
