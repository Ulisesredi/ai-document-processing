import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    env: {
      MODEL_API_KEY: 'test-key',
      MODEL_ENDPOINT: 'https://model.example.test/chat/completions',
      MODEL_ID: 'test-model',
    },
  },
});
