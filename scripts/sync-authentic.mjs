// Downloads the complete authentic static Nuxt bundle, fonts, WebGL2 shaders,
// real studio photography (.webp), and Meshopt 3D iphone.glb from https://premotio.com/
import fs from 'node:fs'
import path from 'node:path'

const ORIGIN = 'https://premotio.com'
const PROJECT_ROOT = '/Users/annorisfernandez/Desktop/GitHub - Proyectos/velotio'
const PUB = path.join(PROJECT_ROOT, 'public')

fs.rmSync(PUB, { recursive: true, force: true })
fs.mkdirSync(PUB, { recursive: true })

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const results = new Map() // pathname -> { status, bytes }
const visited = new Set()

function cleanPath(p) {
  let out = p.split('#')[0].split('?')[0].trim()
  if (!out.startsWith('/')) out = '/' + out
  return out
}

async function download(rawUrlPath, savePathOverride = null, required = false) {
  const urlPath = rawUrlPath.startsWith('http') ? rawUrlPath : rawUrlPath.startsWith('/') ? rawUrlPath : '/' + rawUrlPath
  const pathname = urlPath.startsWith('http') ? new URL(urlPath).pathname : cleanPath(urlPath)
  const fullUrl = urlPath.startsWith('http') ? urlPath : ORIGIN + urlPath
  const targetRel = savePathOverride || pathname
  const key = targetRel

  if (visited.has(key)) return null
  visited.add(key)

  const res = await fetch(fullUrl, { headers: { 'User-Agent': UA, Accept: '*/*' } })
  if (!res.ok) {
    results.set(key, { status: res.status, bytes: 0, required })
    if (required) {
      throw new Error(`REQUIRED asset failed: ${fullUrl} -> HTTP ${res.status}`)
    }
    return null
  }
  const buf = new Uint8Array(await res.arrayBuffer())
  const dest = path.join(PUB, targetRel.replace(/^\/+/, ''))
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.writeFileSync(dest, buf)
  results.set(key, { status: res.status, bytes: buf.byteLength, required })
  return { pathname: targetRel, buf, contentType: res.headers.get('content-type') || '' }
}

// 1. Download raw unhydrated SSR HTML
console.log('1) Fetching raw SSR index.html...')
const indexRes = await download('/', '/index.html', true)
const indexHtml = new TextDecoder().decode(indexRes.buf)

// 2. Discover payload, fonts, icons, manifest, and /_nuxt/* files from index.html
const htmlAssets = new Set()
const payloadMatch = indexHtml.match(/\/_payload\.json(?:\?[^"'\s>]+)?/)
if (payloadMatch) {
  console.log('2) Fetching payload:', payloadMatch[0])
  await download(payloadMatch[0], '/_payload.json', true)
}

for (const m of indexHtml.matchAll(/\/_nuxt\/[A-Za-z0-9_.\-]+\.(?:js|css|svg|wasm|webp|png|woff2)/g)) {
  htmlAssets.add(cleanPath(m[0]))
}
for (const m of indexHtml.matchAll(/(?:href|src)=["'](\/(?:fonts|favicon|apple-touch|site\.webmanifest|og-|twitter-)[^"'#?]*)/g)) {
  htmlAssets.add(cleanPath(m[1]))
}
// Standard root assets
for (const p of ['/favicon.ico', '/favicon.svg', '/apple-touch-icon.png', '/site.webmanifest', '/fonts/InterTight-Variable.woff2']) {
  htmlAssets.add(p)
}

console.log('3) Fetching HTML-referenced assets:', htmlAssets.size)
const jsQueue = []
const seenJs = new Set()
const cssQueue = []

for (const p of htmlAssets) {
  const isReq = p.endsWith('.woff2') || p.includes('BtShgc1t') || p.includes('auDzjcX3') || p.includes('CeRC1V7Q')
  const r = await download(p, p, isReq)
  if (r) {
    if (p.endsWith('.js') && !seenJs.has(p)) { seenJs.add(p); jsQueue.push(p) }
    if (p.endsWith('.css')) cssQueue.push(p)
  }
}

// 3. Recursively scan all JS files for __vite__mapDeps, ./chunks, and /_nuxt/* assets
const textDecoder = new TextDecoder()
const discoveredStaticMedia = new Set()

const knownMedia = [
  ...Array.from({ length: 9 }, (_, i) => `/pictures/${i + 1}.webp`),
  '/library/wall.webp',
  '/customization/black.webp',
  '/customization/cream.webp',
  '/customization/purple.webp',
  '/customization/red.webp',
  '/customization/panel-still.webp',
  '/devices/iphone.glb',
  '/devices/screen-editor.webp',
  '/devices/screen-library.webp',
  '/devices/screen-loop-a.webp',
  '/devices/screen-loop-b.webp',
  '/handoff/1440x900-light.webp',
  '/handoff/1440x900-dark.webp',
  '/handoff/1280x800-light.webp',
  '/handoff/1280x800-dark.webp',
  '/handoff/1512x945-light.webp',
  '/handoff/1728x1080-light.webp',
  '/handoff/1920x1200-light.webp',
]
for (const m of knownMedia) discoveredStaticMedia.add(m)

const requiredMedia = new Set([
  ...Array.from({ length: 9 }, (_, i) => `/pictures/${i + 1}.webp`),
  '/library/wall.webp',
  '/customization/black.webp',
  '/customization/cream.webp',
  '/customization/purple.webp',
  '/customization/red.webp',
  '/customization/panel-still.webp',
  '/devices/iphone.glb',
  '/devices/screen-editor.webp',
  '/devices/screen-library.webp',
  '/devices/screen-loop-a.webp',
  '/devices/screen-loop-b.webp',
  '/handoff/1440x900-light.webp',
])

while (jsQueue.length > 0) {
  const rel = jsQueue.shift()
  const full = path.join(PUB, rel.replace(/^\/+/, ''))
  if (!fs.existsSync(full)) continue
  const code = textDecoder.decode(fs.readFileSync(full))

  // Scan __vite__mapDeps or relative ./foo.js|css|svg|wasm
  for (const m of code.matchAll(/["'`]\.\/([A-Za-z0-9_.\-]+\.(?:js|css|svg|wasm|webp|png|woff2))["'`]/g)) {
    const next = '/_nuxt/' + m[1]
    if (!visited.has(next)) {
      const r = await download(next, next, false)
      if (r && next.endsWith('.js') && !seenJs.has(next)) { seenJs.add(next); jsQueue.push(next) }
      if (r && next.endsWith('.css')) cssQueue.push(next)
    }
  }

  // Scan explicit root-relative /_nuxt/* references
  for (const m of code.matchAll(/\/_nuxt\/([A-Za-z0-9_.\-]+\.(?:js|css|svg|wasm|webp|png|woff2))/g)) {
    const next = '/_nuxt/' + m[1]
    if (!visited.has(next)) {
      const r = await download(next, next, false)
      if (r && next.endsWith('.js') && !seenJs.has(next)) { seenJs.add(next); jsQueue.push(next) }
      if (r && next.endsWith('.css')) cssQueue.push(next)
    }
  }

  // Scan any static media paths
  for (const m of code.matchAll(/(\/(?:pictures|library|customization|devices|handoff|fonts|editor|media|images)\/[A-Za-z0-9_.\-/]+\.(?:webp|png|jpg|jpeg|svg|glb|gltf|woff2|mp4|webm|wasm))/gi)) {
    discoveredStaticMedia.add(cleanPath(m[1]))
  }
}

// Also scan CSS files for url(...)
for (const rel of cssQueue) {
  const full = path.join(PUB, rel.replace(/^\/+/, ''))
  if (!fs.existsSync(full)) continue
  const css = textDecoder.decode(fs.readFileSync(full))
  for (const m of css.matchAll(/url\(["']?(\/[^)"'\s]+)["']?\)/g)) {
    const p = cleanPath(m[1])
    if (!p.startsWith('/_nuxt/')) discoveredStaticMedia.add(p)
    else if (!visited.has(p)) await download(p, p, false)
  }
}

// Also grab _payload.json for any media paths
const payloadTxt = fs.readFileSync(path.join(PUB, '_payload.json'), 'utf8')
for (const m of payloadTxt.matchAll(/(\/(?:pictures|library|customization|devices|handoff|fonts|editor|media|images)\/[A-Za-z0-9_.\-/]+\.(?:webp|png|jpg|jpeg|svg|glb|woff2))/gi)) {
  discoveredStaticMedia.add(cleanPath(m[1]))
}

// 4. Download all discovered static media
console.log('4) Fetching discovered static media:', discoveredStaticMedia.size)
for (const p of [...discoveredStaticMedia].sort()) {
  await download(p, p, requiredMedia.has(p))
}

// 5. Summary
let okCount = 0, failCount = 0, totalBytes = 0
for (const [k, v] of [...results.entries()].sort()) {
  if (v.status === 200) {
    okCount++
    totalBytes += v.bytes
    console.log(`  [200] ${k} (${(v.bytes / 1024).toFixed(1)} KB)`)
  } else {
    failCount++
    console.log(`  [${v.status}] ${k} ${v.required ? 'REQUIRED!' : '(optional)'}`)
  }
}
console.log(`\nSync complete: ${okCount} downloaded (${(totalBytes / 1024 / 1024).toFixed(2)} MB), ${failCount} skipped/404.`)
