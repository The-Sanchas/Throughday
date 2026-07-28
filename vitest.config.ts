import { defineConfig } from 'vitest/config'

// Separate config so the electron plugin is NOT loaded during unit tests.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
