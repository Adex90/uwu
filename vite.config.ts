import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export function createAppConfig(mode: string) {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss()],
    base: env.VITE_PUBLIC_BASE || '/',
    build: {
      outDir: 'dist',
      emptyOutDir: true,
    },
  }
}

export default defineConfig(({ mode }) => createAppConfig(mode))
