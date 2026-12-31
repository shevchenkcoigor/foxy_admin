import { sentryVitePlugin } from '@sentry/vite-plugin'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react(),
        sentryVitePlugin({
            org: 'spiritecosse',
            project: 'faithfishart-admin',
        }),
    ],

    // One .env for all worktrees. A .env in the checkout is not read.
    envDir: join(homedir(), '.config', 'foxy_admin'),

    server: {
        host: true,
        port: 5176,
    },

    base: '/',

    build: {
        sourcemap: true,
    },
})
