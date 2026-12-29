import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages: PAGES_BASE=/promo-banner-prototype/ npm run build
  base: process.env.PAGES_BASE ?? '/',
  plugins: [react()],
})
