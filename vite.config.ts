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

    resolve: {
        alias: [
            // The root icon files of MUI 5 are CommonJS. Vite 8 hands their
            // module object to react-admin's ESM build instead of the
            // component, so point the imports at the ESM copies.
            {
                find: /^@mui\/icons-material\/(?!esm\/)(.+)$/,
                replacement: '@mui/icons-material/esm/$1',
            },
        ],
    },

    server: {
        host: true,
        port: 5176,
    },

    base: '/',

    build: {
        sourcemap: true,
    },
})
