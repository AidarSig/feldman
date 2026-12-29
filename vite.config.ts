import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: process.env.VITE_BASE || '/feldman/',
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'editorial-copy', test: /generated\/content\.json$/ }],
        },
      },
    },
  },
  server: { fs: { deny: ['**/input/**', '**/temp/**', '.env', '.env.*', '*.{crt,pem}', '**/.git/**'] } },
})
