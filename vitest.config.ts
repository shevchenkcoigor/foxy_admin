import { defineConfig } from 'vitest/config'

// Separate from vite.config.ts so that tests do not load the Sentry plugin.
export default defineConfig({
    test: {
        environment: 'node',
        env: { VITE_JSON_SERVER_URL: 'http://api.test' },
    },
})
