// Generates responsive WebP versions of every newsletter page referenced in
// src/data/newsletters.js and writes a manifest the newsletter page reads.
//
// This project uses pnpm (see pnpm-lock.yaml):
//   pnpm optimize:newsletters           only (re)builds what is missing or stale
//   pnpm optimize:newsletters --force   rebuilds everything
//
// Originals in public/images/newsletters/ are left untouched. They are still
// served as the fallback <img src> for browsers without WebP support.

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { encodeWebp } from './lib/webp-quality.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC_DIR = join(ROOT, 'public')
const OUT_URL_DIR = '/images/newsletters/optimized'
const OUT_DIR = join(PUBLIC_DIR, OUT_URL_DIR)
const MANIFEST = join(ROOT, 'src', 'data', 'newsletterImages.json')

// Candidate widths. Each page gets every width below its own width, plus its
// own width as the largest variant (pages are never upscaled).
const WIDTHS = [480, 828, 1080, 1600, 2160]
// Text-heavy pages: each variant is encoded at the lowest quality that still
// matches the original (lib/webp-quality.mjs), so small body text stays crisp.

const force = process.argv.includes('--force')

const { newsletters, archivedNewsletters } = await import(
  pathToFileURL(join(ROOT, 'src', 'data', 'newsletters.js')).href
)

const pagePaths = new Set()
for (const issue of [...newsletters, ...archivedNewsletters]) {
  for (const page of issue.pages ?? issue.images ?? []) {
    pagePaths.add(typeof page === 'string' ? page : page.src)
  }
}

const slugify = path =>
  basename(path, extname(path))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const previous = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {}
const manifest = {}
mkdirSync(OUT_DIR, { recursive: true })

let originalBytes = 0
let builtBytes = 0
let built = 0

for (const src of [...pagePaths].sort()) {
  const file = join(PUBLIC_DIR, decodeURI(src))
  if (!existsSync(file)) {
    console.warn(`! missing source image: ${src}`)
    continue
  }

  const srcStat = statSync(file)
  const meta = await sharp(file).metadata()
  const widths = [...new Set([...WIDTHS.filter(w => w < meta.width), Math.min(meta.width, WIDTHS.at(-1))])]
  const slug = slugify(src)
  const variants = []

  for (const w of widths) {
    const name = `${slug}-${w}.webp`
    const out = join(OUT_DIR, name)
    const stale = !existsSync(out) || statSync(out).mtimeMs < srcStat.mtimeMs
    if (force || stale) {
      writeFileSync(out, (await encodeWebp(file, w)).buffer)
      built++
    }
    variants.push({ w, src: `${OUT_URL_DIR}/${name}`, bytes: statSync(out).size })
  }

  manifest[src] = { width: meta.width, height: meta.height, variants: variants.map(({ w, src }) => ({ w, src })) }

  const largest = variants.at(-1).bytes
  originalBytes += srcStat.size
  builtBytes += largest
  console.log(
    `${(srcStat.size / 1024).toFixed(0).padStart(6)} KB -> ${(largest / 1024).toFixed(0).padStart(5)} KB @${widths.at(-1)}w` +
      ` (${variants.map(v => `${v.w}:${(v.bytes / 1024).toFixed(0)}K`).join(' ')})  ${basename(src)}`,
  )
}

const json = JSON.stringify(manifest, null, 2) + '\n'
if (json !== JSON.stringify(previous, null, 2) + '\n') writeFileSync(MANIFEST, json)

console.log(
  `\n${pagePaths.size} pages, ${built} variants written. Full-size originals ${(originalBytes / 1048576).toFixed(1)} MB` +
    ` vs largest WebP variants ${(builtBytes / 1048576).toFixed(1)} MB.`,
)
