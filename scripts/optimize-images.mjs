// Creates web-sized WebP copies of the photos the site uses, so pages load quickly
// without visible quality loss.
//
//   pnpm optimize:images           only (re)builds what is missing or stale
//   pnpm optimize:images --force   rebuilds everything this script made
//
// It reads every /images/... path referenced in src/ (template paths such as
// `pc${number}.jpg` included). For each JPG/PNG source larger than MIN_BYTES:
//
// - It encodes a .webp at most MAX_WIDTH wide, at the lowest quality that still
//   looks identical to the original (see lib/webp-quality.mjs).
// - If that WebP is not clearly smaller than an original that is already
//   web-sized, no WebP is written and the site should keep using the original.
// - Gallery photos also get a "-thumb.webp" for the grid.
//
// It then writes src/data/imageOriginals.json, which maps each WebP to its
// original so the site can fall back to the original if a WebP fails to load.
// Originals are never modified or deleted.
//
// Adding a photo: reference it in the code as usual, run this script, then
// follow the "switch" list it prints. Replacing a photo: delete its old .webp
// (and -thumb.webp), then run it again.
//
// An existing .webp that the code already points at is never overwritten, even
// with --force. Some (such as the executive cards) are cropped by hand.
//
// It also writes /logo-192.png, the small logo used in the navbar and as the
// browser-tab icon. /logo.png stays as the full-size original.
//
// Newsletters have their own script (optimize-newsletters.mjs).

import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { encodeWebp } from './lib/webp-quality.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC_DIR = join(ROOT, 'public')
const SRC_DIR = join(ROOT, 'src')
const MANIFEST = join(SRC_DIR, 'data', 'imageOriginals.json')
const SKIP_PREFIXES = ['/images/newsletters/']
const THUMB_PREFIXES = ['/images/gallery/']
const MIN_BYTES = 150 * 1024
const MAX_WIDTH = 1600
const THUMB_WIDTH = 640
// A WebP must be at least this much smaller than a web-sized original to be worth using.
const MIN_SAVING = 0.25
const SOURCE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.JPG', '.JPEG', '.PNG']

const force = process.argv.includes('--force')
const kb = bytes => `${Math.round(bytes / 1024)} KB`
const toUrl = file => '/' + relative(PUBLIC_DIR, file).replaceAll('\\', '/')

function* filesIn(dir, pattern) {
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* filesIn(path, pattern)
    else if (pattern.test(entry.name)) yield path
  }
}

const codeFiles = () => [...filesIn(SRC_DIR, /\.(jsx?|tsx?)$/)]

// 1. Collect referenced image paths, without extension or "-thumb" suffix.
//    `codeUsesWebp` marks paths the code already loads as .webp.
const references = new Set()
const codeUsesWebp = new Set()
for (const file of codeFiles()) {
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
const keptOriginal = []

async function build(reference, source, output, width, { allowKeepOriginal }) {
  // Hand-made or already-reviewed files the code uses are left alone.
  if (codeUsesWebp.has(reference) && existsSync(output)) return 'exists'
  if (!isStale(source, output)) return 'exists'
  const meta = await sharp(source).metadata()
  const result = await encodeWebp(source, width)
  const sourceBytes = statSync(source).size
  if (allowKeepOriginal && meta.width <= width && result.buffer.length > sourceBytes * (1 - MIN_SAVING)) {
    if (existsSync(output)) rmSync(output)
    keptOriginal.push(toUrl(source))
    console.log(`  ${toUrl(output).slice(1).padEnd(58)} kept original (${kb(sourceBytes)}; WebP would be ${kb(result.buffer.length)})`)
    return 'original'
  }
  writeFileSync(output, result.buffer)
  built++
  console.log(`  ${toUrl(output).slice(1).padEnd(58)} ${kb(sourceBytes).padStart(8)} -> ${kb(result.buffer.length).padStart(6)}  q${result.quality} ssim ${result.ssim.toFixed(3)}`)
  return 'built'
}

for (const [reference, source] of [...sources].sort()) {
  const size = statSync(source).size
  if (size < MIN_BYTES) continue
  const base = join(PUBLIC_DIR, reference)
  const outcome = await build(reference, source, `${base}.webp`, MAX_WIDTH, { allowKeepOriginal: true })
  if (THUMB_PREFIXES.some(prefix => reference.startsWith(prefix))) {
    await build(reference, source, `${base}-thumb.webp`, THUMB_WIDTH, { allowKeepOriginal: false })
  }
  before += size
  after += existsSync(`${base}.webp`) && outcome !== 'original' ? statSync(`${base}.webp`).size : size
}

const logo = join(PUBLIC_DIR, 'logo.png')
const smallLogo = join(PUBLIC_DIR, 'logo-192.png')
if (isStale(logo, smallLogo)) {
  await sharp(logo).resize(192, 192).png({ compressionLevel: 9, palette: true }).toFile(smallLogo)
  built++
  console.log(`  ${'logo-192.png'.padEnd(58)} ${kb(statSync(logo).size).padStart(8)} -> ${kb(statSync(smallLogo).size)}`)
}

// 4. Fallback manifest: every optimised file the code can load -> its original.
const originals = { '/logo-192.png': '/logo.png' }
for (const [reference, source] of [...sources].sort()) {
  for (const suffix of ['.webp', '-thumb.webp']) {
    if (existsSync(join(PUBLIC_DIR, reference + suffix))) originals[reference + suffix] = toUrl(source)
  }
}
const json = JSON.stringify(originals, null, 2) + '\n'
if (!existsSync(MANIFEST) || readFileSync(MANIFEST, 'utf8') !== json) writeFileSync(MANIFEST, json)

// 5. Point out references that should change.
const toWebp = []
const toOriginal = []
for (const file of codeFiles()) {
  const text = readFileSync(file, 'utf8')
  const where = relative(ROOT, file).replaceAll('\\', '/')
  for (const [path] of text.matchAll(/\/images\/[^'"`\n]+?\.(?:jpe?g|png|webp)/gi)) {
    if (SKIP_PREFIXES.some(prefix => path.startsWith(prefix)) || path.includes('${')) continue
    if (/\.webp$/i.test(path)) {
      if (!existsSync(join(PUBLIC_DIR, path))) toOriginal.push(`${where}: ${path}`)
    } else if (existsSync(join(PUBLIC_DIR, path.replace(/\.(jpe?g|png)$/i, '.webp')))) {
      toWebp.push(`${where}: ${path}`)
    }
  }
}

console.log(`\n${built} file(s) written. Full-size photos: ${kb(before)} -> ${kb(after)}.`)
if (keptOriginal.length) console.log(`${keptOriginal.length} photo(s) stay as their original file (already web-sized).`)
if (toWebp.length) {
  console.log('\nThese references can switch to their .webp version:')
  for (const line of toWebp) console.log(`  ${line}`)
}
if (toOriginal.length) {
  console.log('\nThese references point at a .webp that does not exist; use the original file instead:')
  for (const line of toOriginal) console.log(`  ${line}`)
}
