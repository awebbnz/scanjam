import { defineConfig } from 'vitest/config';
import { BROWSERS } from './src/baseline.js';

export default defineConfig({
  base: './', // works at any address, including github.io/scanjam/
  build: { target: BROWSERS },
  test: { include: ['test/**/*.test.js'] },
});
