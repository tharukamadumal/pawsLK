import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    include: ['src/**/*.spec.ts'],
    coverage: { include: ['src/**/*.ts'], exclude: ['src/main.ts', 'src/seed.ts', 'src/testing.ts', 'src/**/*.module.ts', 'src/entities/**', 'src/**/*.spec.ts'] },
  },
});
