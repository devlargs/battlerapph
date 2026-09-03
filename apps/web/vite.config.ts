import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

const config = defineConfig({
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    nitro({
      rollupConfig: { external: [/^@sentry\//] },
      routeRules: {
        '/': { swr: 300 },
        '/battles/**': { swr: 900 },
        '/emcees/**': { swr: 900 },
        '/events/**': { swr: 900 },
        '/locations/**': { swr: 900 },
        '/blog/**': { swr: 900 },
        '/stats': { swr: 900 },
        '/sitemap.xml': { swr: 3600 },
        '/debug': { headers: { 'cache-control': 'no-store' } },
        '/account/**': { headers: { 'cache-control': 'no-store' } },
      },
    }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
})

export default config
