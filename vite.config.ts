import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Hosting di root domain (InfinityFree: safatina.infinityfree.me)
  base: '/',

  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },

  // Saat `npm run dev`, request /api diteruskan ke server PHP lokal
  // (jalankan:  php -S localhost:8080 htdocs/api/index.php  dari folder project)
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },

  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
})
