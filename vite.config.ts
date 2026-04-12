import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const resolvedGoogleClientId =
    env.VITE_GOOGLE_CLIENT_ID?.trim() || env.GOOGLE_CLIENT_ID?.trim() || ''

  return {
    plugins: [react(), tailwindcss()],
    define: {
      'import.meta.env.VITE_GOOGLE_CLIENT_ID': JSON.stringify(resolvedGoogleClientId),
    },
    server: {
      proxy: {
        '/api': 'http://localhost:3000',
      },
    },
    preview: {
      proxy: {
        '/api': 'http://localhost:3000',
      },
    },
  }
})
