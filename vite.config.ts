import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/mrinal-bhatt-learning-app/' : '/',
  plugins: [react()],
  server: {
    allowedHosts: ['53b36c7d-6260-43cc-805d-0c1dc4ef336d--5173.northcentralus.adcproxy.io'],
  },
})
