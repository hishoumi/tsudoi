import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // VITE_SITE_URL (e.g. https://tsudoi.example.com) makes og:image / og:url absolute
  const site = (loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL || '').replace(/\/$/, '')

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [
      react(),
      tailwindcss(),
      { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', site) },
    ],
  }
})
