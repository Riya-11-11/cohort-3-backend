import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const backendEnvDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '../backend')

export default defineConfig(({ mode }) => {
  const backendEnv = loadEnv(mode, backendEnvDirectory, 'PORT')
  const backendPort = process.env.PORT || backendEnv.PORT || '5000'

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api': {
          target: `http://127.0.0.1:${backendPort}`,
          changeOrigin: true,
        },
      },
    },
  }
})
