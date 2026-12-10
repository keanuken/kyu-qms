import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import legacy from '@vitejs/plugin-legacy'
import pages from './pages.json'

const backend = process.env.KYU_BACKEND_URL ?? 'http://localhost:3000'

// Batas bawah browser layar TV/kiosk. Chrome 49 dipilih karena di bawah itu
// CSS custom properties belum ada, dan itu tidak bisa ditambal dengan polyfill.
const OLDEST_CHROME = 49

const input = Object.fromEntries(
  [...new Set(Object.values(pages))].map((file) => [file.replace('.html', ''), fileURLToPath(new URL(file, import.meta.url))]),
)

// Di produksi Express yang memetakan /tv → tv.html, dst. Plugin ini meniru hal yang sama saat `vite dev`.
function pageRoutes() {
  return {
    name: 'kyu-page-routes',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const { pathname } = new URL(req.url, 'http://localhost')
        // Sama dengan src/app.js: alamat utama langsung ke halaman masuk petugas.
        if (pathname === '/') {
          res.writeHead(302, { Location: '/login' })
          res.end()
          return
        }
        const segment = pathname.split('/')[1]
        if (Object.hasOwn(pages, segment)) req.url = `/${pages[segment]}`
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    // Membuat bundle kedua (nomodule) untuk browser Smart TV / Android TV box versi lama.
    // Browser modern tidak mengunduhnya.
    legacy({ targets: [`chrome >= ${OLDEST_CHROME}`, 'android >= 5', 'safari >= 10'] }),
    pageRoutes(),
  ],
  build: {
    // plugin-legacy hanya menurunkan JavaScript. CSS diturunkan lewat opsi ini.
    cssTarget: `chrome${OLDEST_CHROME}`,
    rolldownOptions: { input },
  },
  server: {
    proxy: {
      '/api': backend,
      '/docs': backend,
      '/socket.io': { target: backend, ws: true },
    },
  },
})
