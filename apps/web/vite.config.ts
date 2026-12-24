import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'
import { routeRules } from './src/lib/route-rules'

const config = defineConfig({
  envPrefix: ['VITE_'],
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    nitro({
      rollupConfig: { external: [/^@sentry\//] },
      routeRules,
      compressPublicAssets: { gzip: true, brotli: true },
      handlers: [
        {
          route: '/**',
          handler: './src/server/canonical-address.ts',
          middleware: true,
        },
        {
          route: '/**',
          handler: './src/server/compression.ts',
          middleware: true,
        },
      ],
    }),
    tailwindcss(),
    tanstackStart({
      router: {
        codeSplittingOptions: {
          defaultBehavior: [['loader', 'component'], ['errorComponent'], ['notFoundComponent']],
        },
      },
    }),
    viteReact(),
  ],
})

export default config
