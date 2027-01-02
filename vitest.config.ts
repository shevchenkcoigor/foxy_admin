import { defineConfig } from 'vitest/config'

// Separate from vite.config.ts so that tests do not load the Sentry plugin.
export default defineConfig({
    test: {
        environment: 'node',
        env: { VITE_JSON_SERVER_URL: 'http://api.test' },
        // react-admin's ESM build imports MUI 5 directories, which Node cannot
        // resolve on its own, so Vite has to process those packages.
        server: { deps: { inline: [/ra-/, 'react-admin'] } },
    },
})
