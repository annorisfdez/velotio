// Zero-dependency GitHub Pages subpath builder for /velotio/
import fs from 'node:fs'
import path from 'node:path'

const SLUG = "velotio"
const PREFIX = '/' + SLUG
const ROOT = path.resolve(import.meta.dirname, '..')
const SRC = path.resolve(ROOT, "public")
const OUT = path.join(ROOT, '_gh_pages')

const SKIP_TOP = new Set([
  '.git', '.github', 'node_modules', 'scripts', '_gh_pages',
  'package.json', 'package-lock.json', 'bun.lock', 'bun.lockb',
  'README.md', 'server.js', 'server.mjs', 'server.py', 'check.mjs',
  'verify-assets.mjs', 'download-errors.json', 'asset-manifest.json',
  'Start.command', '.gitignore', 'velotio-demo.gif',
])

fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })

function copyRecursive(from, to, isRoot = false) {
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (isRoot && SKIP_TOP.has(entry.name)) continue
    if (entry.name === '.DS_Store') continue
    const f = path.join(from, entry.name)
    const t = path.join(to, entry.name)
    // Skip showcase folder used only by README
    if (path.relative(SRC, f) === path.join('assets', 'showcase')) continue
    if (entry.isDirectory()) {
      fs.mkdirSync(t, { recursive: true })
      copyRecursive(f, t, false)
    } else if (entry.isFile()) {
      fs.copyFileSync(f, t)
    }
  }
}
copyRecursive(SRC, OUT, true)
fs.writeFileSync(path.join(OUT, '.nojekyll'), '')

// For velotio: populate missing handoff viewport sizes with 1440x900 fallback
if (SLUG === 'velotio') {
  const hd = path.join(OUT, 'handoff')
  if (fs.existsSync(hd)) {
    const sizes = ['1280x720','1280x800','1280x960','1440x778','1440x900','1440x1080','1512x817','1512x945','1512x1134','1728x934','1728x1080','1728x1296','1920x1038','1920x1200','1920x1440','2560x1384','2560x1600','2560x1920']
    for (const theme of ['light', 'dark']) {
      const srcFile = path.join(hd, '1440x900-' + theme + '.webp')
      if (!fs.existsSync(srcFile)) continue
      for (const s of sizes) {
        const dst = path.join(hd, s + '-' + theme + '.webp')
        if (!fs.existsSync(dst)) fs.copyFileSync(srcFile, dst)
      }
    }
  }
}

// Collect exact whitelist of top-level files/dirs in _gh_pages/
const topEntries = fs.readdirSync(OUT)
  .filter((n) => n !== '.nojekyll' && n !== 'index.html' && n !== '404.html')
  .sort((a, b) => b.length - a.length)

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const wlPattern = topEntries.map(esc).join('|')

// Runtime shim injected first in <head> so dynamic fetch/XHR/Worker/img/script root-relative URLs work under /<slug>/
const SHIM_RE_SRC = '^/(?:' + topEntries.map(esc).join('|') + ')(?:/|\\?|#|$)'
const SHIM = '<script>(function(){var B=' + JSON.stringify(PREFIX) + ';if(location.pathname.indexOf(B)!==0)return;var R=new RegExp(' + JSON.stringify(SHIM_RE_SRC) + ');function fx(u){if(typeof u==="string"&&u.charAt(0)==="/"&&u.charAt(1)!=="/"&&u.indexOf(B+"/")!==0&&u!==B&&R.test(u))return B+u;return u;}var _f=window.fetch;if(_f)window.fetch=function(i,n){if(typeof i==="string")i=fx(i);else if(i&&typeof i==="object"&&i.url){try{var nu=new URL(i.url,location.href);if(nu.origin===location.origin){var fp=fx(nu.pathname);if(fp!==nu.pathname)i=new Request(fp+nu.search+nu.hash,i);}}catch(e){}}return _f.call(this,i,n);};var _x=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){var a=Array.prototype.slice.call(arguments);if(typeof u==="string")a[1]=fx(u);return _x.apply(this,a);};var _w=window.Worker;if(_w)window.Worker=function(u,o){return new _w(typeof u==="string"?fx(u):u,o);};var _s=Element.prototype.setAttribute;Element.prototype.setAttribute=function(k,v){if((k==="src"||k==="href"||k==="poster"||k==="data-src")&&typeof v==="string")v=fx(v);return _s.call(this,k,v);};[HTMLImageElement,HTMLScriptElement,HTMLLinkElement,HTMLSourceElement].forEach(function(C){var d=Object.getOwnPropertyDescriptor(C.prototype,"src");if(d&&d.set)Object.defineProperty(C.prototype,"src",{get:d.get,set:function(v){return d.set.call(this,fx(v));},configurable:true});});var ld=Object.getOwnPropertyDescriptor(HTMLLinkElement.prototype,"href");if(ld&&ld.set)Object.defineProperty(HTMLLinkElement.prototype,"href",{get:ld.get,set:function(v){return ld.set.call(this,fx(v));},configurable:true});})();<\/script>'

// Regex helpers (NEVER touch // protocol-relative or already-prefixed /<slug>/)
const attrRe = new RegExp('((?:href|src|poster|data-src|data-bg|content|action)=["\x27])(\\/(?:' + wlPattern + ')(?=[\\/"\x27?#\\s]|$))', 'g')
const jsonRe = new RegExp('(["\x27])(\\/(?:' + wlPattern + ')(?=[\\/"\x27?#$]|$))', 'g')
const tmplRe = new RegExp('(\`)((\\/(?:' + wlPattern + '))(?=[\\/\`?#$]|$))', 'g')
const cssUrlRe = new RegExp('(url\\([\\s"\x27]*)(\\/(?:' + wlPattern + ')(?=[\\/"\x27?#)\\s]|$))', 'g')
const srcsetRe = new RegExp('(^|,\\s*)(\\/(?:' + wlPattern + ')(?=[\\/,\\s?#]|$))', 'g')

function rewriteHtml(html) {
  let out = html
  out = out.replace(/<base\s+href=["\x27]\/["\x27]\s*\/?>/gi, '<base href="' + PREFIX + '/">')
  out = out.replace(attrRe, '$1' + PREFIX + '$2')
  out = out.replace(cssUrlRe, '$1' + PREFIX + '$2')
  // Rewrite srcset attribute values individually
  out = out.replace(/(srcset=["\x27])([^"\x27]+)(["\x27])/gi, (_, p1, val, p3) => {
    return p1 + val.replace(srcsetRe, '$1' + PREFIX + '$2') + p3
  })
  // Rewrite JSON/importmap root-relative paths inside <script> tags
  out = out.replace(/(<script[^>]*>)([\s\S]*?)(<\/script>)/gi, (_, open, body, close) => {
    if (!body) return open + body + close
    let b = body.replace(jsonRe, '$1' + PREFIX + '$2')
    b = b.replace(tmplRe, '$1' + PREFIX + '$2')
    b = b.replace(cssUrlRe, '$1' + PREFIX + '$2')
    if (SLUG === 'velotio') {
      b = b.replaceAll('baseURL:"/"', 'baseURL:"/velotio/"')
      b = b.replaceAll('buildAssetsDir:"/_nuxt/"', 'buildAssetsDir:"/_nuxt/"')
    }
    return open + b + close
  })
  // Inject runtime shim immediately after <head>
  if (/<head[^>]*>/i.test(out)) {
    out = out.replace(/<head[^>]*>/i, (m) => m + SHIM)
  }
  return out
}

function rewriteCss(css) {
  return css.replace(cssUrlRe, '$1' + PREFIX + '$2')
}

function rewriteJs(js) {
  let out = js.replace(jsonRe, '$1' + PREFIX + '$2')
  out = out.replace(tmplRe, '$1' + PREFIX + '$2')
  out = out.replace(cssUrlRe, '$1' + PREFIX + '$2')
  // Fix Vite modulepreload base prefix (e.g. function(e){return`/`+e})
  if (SLUG === 'drop-rewards') {
    out = out.replace(/return\s*[`"\x27]\/[`"\x27]\s*\+/g, 'return "' + PREFIX + '/"+')
  }
  // Also handle dynamic /_nuxt/ imports inside compiled chunks
  if (SLUG === 'velotio') {
    out = out.replaceAll('"/velotio/_nuxt/"', '"/velotio/_nuxt/"')
    out = out.replaceAll('baseURL:"/"', 'baseURL:"/velotio/"')
  }
  return out
}

let htmlCount = 0, cssCount = 0, jsCount = 0
function walkAndRewrite(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name)
    if (e.isDirectory()) { walkAndRewrite(f); continue }
    const ext = path.extname(e.name).toLowerCase()
    if (ext === '.html') {
      const orig = fs.readFileSync(f, 'utf8')
      const next = rewriteHtml(orig)
      if (next !== orig) fs.writeFileSync(f, next, 'utf8')
      htmlCount++
    } else if (ext === '.css') {
      const orig = fs.readFileSync(f, 'utf8')
      const next = rewriteCss(orig)
      if (next !== orig) fs.writeFileSync(f, next, 'utf8')
      cssCount++
    } else if (ext === '.js' || ext === '.mjs') {
      const orig = fs.readFileSync(f, 'utf8')
      const next = rewriteJs(orig)
      if (next !== orig) fs.writeFileSync(f, next, 'utf8')
      jsCount++
    } else if (ext === '.json') {
      const orig = fs.readFileSync(f, 'utf8')
      const next = orig.replace(jsonRe, '$1' + PREFIX + '$2')
      if (next !== orig) fs.writeFileSync(f, next, 'utf8')
    }
  }
}
walkAndRewrite(OUT)

// Avoid infinite double-prefixing if anything matched twice
function dedup(dir) {
  const dbl = PREFIX + PREFIX + '/'
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name)
    if (e.isDirectory()) { dedup(f); continue }
    if (/\.(html|css|js|mjs|json)$/i.test(e.name)) {
      const t = fs.readFileSync(f, 'utf8')
      if (t.includes(dbl)) fs.writeFileSync(f, t.replaceAll(dbl, PREFIX + '/'), 'utf8')
    }
  }
}
dedup(OUT)

console.log(`Built _gh_pages for /${SLUG}/ (${topEntries.length} whitelisted entries; ${htmlCount} HTML, ${cssCount} CSS, ${jsCount} JS)`)
