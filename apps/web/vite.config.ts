import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'
import { routeRules } from './src/lib/route-rules'

const config = defineConfig({
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    nitro({
      rollupConfig: { external: [/^@sentry\//] },
      routeRules,
    }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
})

export default config
