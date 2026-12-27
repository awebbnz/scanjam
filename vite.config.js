import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './', // works at any address, including github.io/scanjam/
  test: { include: ['test/**/*.test.js'] },
});
