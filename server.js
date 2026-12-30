// Native Bun static server for the authentic velotio mirror on port 5179
import fs from 'node:fs'
import path from 'node:path'

const PUB = path.resolve(import.meta.dir, 'public')
const PORT = 5179

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.webmanifest': 'application/manifest+json',
}

Bun.serve({
  port: PORT,
  hostname: '0.0.0.0',
  fetch(req) {
    const url = new URL(req.url)
    let pathname = decodeURIComponent(url.pathname)

    // Normalize root
    if (pathname === '/') pathname = '/index.html'

    let filePath = path.join(PUB, pathname.replace(/^\/+/, ''))

    // Prevent path traversal
    if (!filePath.startsWith(PUB)) {
      return new Response('Forbidden', { status: 403 })
    }

    // Handoff fallback: if a viewport-specific resolution isn't mirrored, serve 1440x900-{theme}.webp
    if (!fs.existsSync(filePath) && /^\/handoff\/\d+x\d+-(light|dark)\.webp$/.test(pathname)) {
      const theme = pathname.endsWith('dark.webp') ? 'dark' : 'light'
      filePath = path.join(PUB, 'handoff', `1440x900-${theme}.webp`)
    }

    // Serve exact static file if present
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase()
      const headers = {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': ['.html', '.js', '.svg', '.json'].includes(ext) ? 'no-store' : 'public, max-age=3600',
      }
      return new Response(Bun.file(filePath), { headers })
    }

    // SPA fallback for routes without extension (e.g. /legal/privacy)
    if (!path.extname(pathname)) {
      const indexHtml = path.join(PUB, 'index.html')
      return new Response(Bun.file(indexHtml), {
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
      })
    }

    return new Response('Not Found', { status: 404 })
  },
})

console.log(`velotio running at http://localhost:${PORT}/`)
