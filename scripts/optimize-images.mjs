// Creates web-sized WebP copies of the photos the site uses, so pages load quickly.
//
//   pnpm optimize:images           only (re)builds what is missing or stale
//   pnpm optimize:images --force   rebuilds everything
//
// It reads every /images/... path referenced in src/ (template paths such as
// `pc${number}.jpg` included) and, for each JPG/PNG source larger than
// MIN_BYTES, writes a sibling .webp at most MAX_WIDTH wide. Gallery photos also
// get a small "-thumb.webp" for the grid; the full .webp opens in the lightbox.
//
// Adding a photo: reference it in the code as usual, run this script, then
// change the reference's extension to .webp (the script lists any it finds).
// Replacing a photo: delete its old .webp (and -thumb.webp), then run again.
//
// An existing .webp that the code already points at is never overwritten, even
// with --force. Some (such as the executive cards) are cropped by hand.
//
// It also writes /logo-192.png, the small logo used in the navbar and as the
// browser-tab icon. /logo.png stays as the full-size original.
//
// Originals are left untouched. Newsletters have their own script
// (optimize-newsletters.mjs) and are skipped here.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC_DIR = join(ROOT, 'public')
const SRC_DIR = join(ROOT, 'src')
const SKIP_PREFIXES = ['/images/newsletters/']
const THUMB_PREFIXES = ['/images/gallery/']
const MIN_BYTES = 150 * 1024
const MAX_WIDTH = 1600
const THUMB_WIDTH = 640
const WEBP = { quality: 78, effort: 6 }
const SOURCE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.JPG', '.JPEG', '.PNG']

const force = process.argv.includes('--force')
const kb = bytes => `${Math.round(bytes / 1024)} KB`

function* filesIn(dir, pattern) {
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* filesIn(path, pattern)
    else if (pattern.test(entry.name)) yield path
  }
}

// 1. Collect referenced image paths, without extension or "-thumb" suffix.
//    `codeUsesWebp` marks paths the code already loads as .webp; those files
//    are only created when missing, never overwritten.
const references = new Set()
const codeUsesWebp = new Set()
for (const file of filesIn(SRC_DIR, /\.(jsx?|tsx?)$/)) {
  const text = readFileSync(file, 'utf8')
  for (const [path] of text.matchAll(/\/images\/[^'"`\n]+?\.(?:jpe?g|png|webp)/gi)) {
    if (SKIP_PREFIXES.some(prefix => path.startsWith(prefix))) continue
    const reference = path.replace(/(-thumb)?\.(jpe?g|png|webp)$/i, '')
    references.add(reference)
    if (/\.webp$/i.test(path)) codeUsesWebp.add(reference)
  }
}

// 2. Resolve each reference to source files (templates can match several).
const sources = new Map()
for (const reference of references) {
  if (reference.includes('${')) {
    const dir = join(PUBLIC_DIR, dirname(reference))
    const name = reference.split('/').pop()
    const pattern = new RegExp(`^${name.split(/\$\{[^}]+\}/).map(part => part.replace(/[.*+?^()|[\]\\]/g, '\\$&')).join('.+')}\\.(jpe?g|png)$`, 'i')
    if (!existsSync(dir)) continue
    for (const entry of readdirSync(dir)) {
      if (!pattern.test(entry)) continue
      const expanded = `${dirname(reference)}/${entry.replace(/\.[^.]+$/, '')}`
      sources.set(expanded, join(dir, entry))
      if (codeUsesWebp.has(reference)) codeUsesWebp.add(expanded)
    }
    continue
  }
  const source = SOURCE_EXTENSIONS.map(ext => join(PUBLIC_DIR, reference + ext)).find(existsSync)
  if (source) sources.set(reference, source)
}

// 3. Build WebP copies.
const isStale = (source, output) => force || !existsSync(output) || statSync(output).mtimeMs < statSync(source).mtimeMs
let built = 0
let before = 0
let after = 0

async function writeWebp(source, output, width, reference) {
  if (codeUsesWebp.has(reference) && existsSync(output)) return
  if (!isStale(source, output)) return
  await sharp(source).rotate().resize({ width, withoutEnlargement: true }).webp(WEBP).toFile(output)
  built++
  console.log(`  ${relative(PUBLIC_DIR, output).replaceAll('\\', '/').padEnd(58)} ${kb(statSync(source).size).padStart(8)} -> ${kb(statSync(output).size)}`)
}

for (const [reference, source] of [...sources].sort()) {
  const size = statSync(source).size
  if (size < MIN_BYTES) continue
  const base = join(PUBLIC_DIR, reference)
  await writeWebp(source, `${base}.webp`, MAX_WIDTH, reference)
  if (THUMB_PREFIXES.some(prefix => reference.startsWith(prefix))) {
    await writeWebp(source, `${base}-thumb.webp`, THUMB_WIDTH, reference)
  }
  before += size
  after += statSync(`${base}.webp`).size
}

const logo = join(PUBLIC_DIR, 'logo.png')
const smallLogo = join(PUBLIC_DIR, 'logo-192.png')
if (isStale(logo, smallLogo)) {
  await sharp(logo).resize(192, 192).png({ compressionLevel: 9, palette: true }).toFile(smallLogo)
  built++
  console.log(`  ${'logo-192.png'.padEnd(58)} ${kb(statSync(logo).size).padStart(8)} -> ${kb(statSync(smallLogo).size)}`)
}

// 4. Point out references that still use a heavy original.
const stillHeavy = []
for (const file of filesIn(SRC_DIR, /\.(jsx?|tsx?)$/)) {
  const text = readFileSync(file, 'utf8')
  for (const [path] of text.matchAll(/\/images\/[^'"`\n]+?\.(?:jpe?g|png)/gi)) {
    if (SKIP_PREFIXES.some(prefix => path.startsWith(prefix)) || path.includes('${')) continue
    const webp = join(PUBLIC_DIR, path.replace(/\.(jpe?g|png)$/i, '.webp'))
    if (existsSync(webp)) stillHeavy.push(`${relative(ROOT, file).replaceAll('\\', '/')}: ${path}`)
  }
}

console.log(`\n${built} file(s) written. Full-size photos: ${kb(before)} -> ${kb(after)}.`)
if (stillHeavy.length) {
  console.log('\nThese references can switch to their .webp version:')
  for (const line of stillHeavy) console.log(`  ${line}`)
}
