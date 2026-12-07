import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// The built page is written to the repo root, which GitHub Pages serves as-is.
// Images, fonts and the other static pages already live there, so in dev we serve them from ../
const repoRoot = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const types: Record<string, string> = { '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.html': 'text/html', '.woff2': 'font/woff2' }
function serveRepoRoot(): Plugin {
  return {
    name: 'serve-repo-root',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url || '').split('?')[0])
        if (url === '/' || url.startsWith('/@') || url.startsWith('/src') || url.startsWith('/node_modules')) return next()
        const file = path.join(repoRoot, url)
        if (!file.startsWith(repoRoot) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next()
        res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream')
        fs.createReadStream(file).pipe(res)
      })
    },
  }
}

// The build can't empty the repo root, so it clears only its own assets/ folder before writing.
function cleanAssets(): Plugin {
  return {
    name: 'clean-assets',
    apply: 'build',
    buildStart() {
      fs.rmSync(path.join(repoRoot, 'assets'), { recursive: true, force: true })
    },
  }
}

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [react(), tailwindcss(), serveRepoRoot(), cleanAssets()],
  build: {
    outDir: repoRoot,
    emptyOutDir: false,
    assetsDir: 'assets',
  },
})
