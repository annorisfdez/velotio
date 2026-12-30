// Surgically rebrands the authentic mirrored bundle from "premotio" -> "velotio"
// Embeds local InterTight-Variable.woff2 inside wordmark SVGs so <img> renders razor-sharp Inter Tight
import fs from 'node:fs'
import path from 'node:path'

const PUB = '/Users/annorisfernandez/Desktop/GitHub - Proyectos/velotio/public'
const fontPath = path.join(PUB, 'fonts/InterTight-Variable.woff2')
const fontB64 = fs.readFileSync(fontPath).toString('base64')

function makeWordmarkSvg({ width, height, fill }) {
  // Exact same viewBox ratio (70.516 x 16.8615) as premotio's original wordmark SVG
  // Uses embedded InterTight-Variable.woff2 so it renders identically inside <img> tags at any scale
  const fontSize = (height * 1.18).toFixed(4)
  const baselineY = (height * 0.87).toFixed(4)
  return `<svg preserveAspectRatio="none" overflow="visible" style="display: block;" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg">
<defs>
<style>
@font-face {
  font-family: "Inter Tight Embed";
  src: url("data:font/woff2;base64,${fontB64}") format("woff2");
  font-weight: 100 900;
  font-style: normal;
}
</style>
</defs>
<text x="0" y="${baselineY}" font-family="Inter Tight Embed, Inter Tight, sans-serif" font-size="${fontSize}" font-weight="600" letter-spacing="-0.045em" fill="${fill}" textLength="${width}" lengthAdjust="spacingAndGlyphs">velotio</text>
</svg>`
}

fs.writeFileSync(
  path.join(PUB, '_nuxt/wordmark.BhESjaqX.svg'),
  makeWordmarkSvg({ width: 70.516, height: 16.8615, fill: '#000000' })
)
fs.writeFileSync(
  path.join(PUB, '_nuxt/wordmark-on-dark.Bh-0pk6H.svg'),
  makeWordmarkSvg({ width: 76.9265, height: 18.3943, fill: '#F5F5F7' })
)
console.log('Generated embedded-font vector velotio wordmark SVGs.')

// Rebrand text files safely
function rebrandText(txt, isHtml = false) {
  let out = txt
  // 1. Neutralize Google Analytics measurement ID & external gtag script so zero external tracking fires
  if (isHtml) {
    out = out.replace(/id:"G-[A-Z0-9]+"/g, 'id:""')
    out = out.replace(/enabled:true,initMode:"manual"/g, 'enabled:false,initMode:"manual"')
  }
  // 2. Replace app & site URLs with valid local origin so new URL(...) never fails
  out = out.replaceAll('https://app.premotio.com', 'http://localhost:5179')
  out = out.replaceAll('https://premotio.com', 'http://localhost:5179')
  out = out.replaceAll('http://app.premotio.com', 'http://localhost:5179')
  out = out.replaceAll('http://premotio.com', 'http://localhost:5179')
  // Also handle escaped regex pattern inside DQvQlzAP.js
  out = out.replaceAll('https:\\/\\/premotio\\.com', 'http:\\/\\/localhost:5179')
  // 3. Replace email, social handles, cookie keys, domain display strings
  out = out.replaceAll('support@premotio.com', 'support@velotio.com')
  out = out.replaceAll('premotiohq', 'velotiohq')
  out = out.replaceAll('premotio-website', 'velotio-website')
  out = out.replaceAll('premotio_consent', 'velotio_consent')
  out = out.replaceAll('premotio_session', 'velotio_session')
  out = out.replaceAll('premotio_oauth', 'velotio_oauth')
  out = out.replaceAll('premotio.com', 'velotio.com')
  // 4. Replace brand name preserving capitalization
  out = out.replaceAll('PREMOTIO', 'VELOTIO')
  out = out.replaceAll('Premotio', 'Velotio')
  out = out.replaceAll('premotio', 'velotio')
  return out
}

const filesToRebrand = [
  'index.html',
  '_payload.json',
  'site.webmanifest',
  ...fs.readdirSync(path.join(PUB, '_nuxt')).filter((f) => f.endsWith('.js')).map((f) => '_nuxt/' + f),
]

const transpiler = new Bun.Transpiler({ loader: 'js' })
let totalRemaining = 0

for (const rel of filesToRebrand) {
  const full = path.join(PUB, rel)
  if (!fs.existsSync(full)) continue
  const orig = fs.readFileSync(full, 'utf8')
  const updated = rebrandText(orig, rel === 'index.html')
  if (updated !== orig) {
    fs.writeFileSync(full, updated, 'utf8')
    console.log(`  [rebranded] ${rel}`)
  }
  const rem = (updated.match(/premotio/gi) || []).length
  if (rem > 0) {
    totalRemaining += rem
    console.warn(`  [WARN] ${rel} still has ${rem} "premotio" hits!`)
  }
  if (rel.endsWith('.js')) {
    try {
      transpiler.scan(updated)
    } catch (err) {
      throw new Error(`JS syntax error after rebrand in ${rel}: ${err.message}`)
    }
  }
}

console.log(`\nRebrand verification complete! Remaining "premotio" hits: ${totalRemaining}`)
console.log('All JS chunks passed Bun.Transpiler parse verification!')
