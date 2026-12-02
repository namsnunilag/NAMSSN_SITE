// Encodes WebP at the lowest quality that still looks like the original.
//
// A fixed quality setting smears fine texture (film grain, fabric, paper) into
// blotches on some photos while wasting bytes on others. Instead, each image is
// encoded at increasing quality until its structural similarity (SSIM) to the
// resized original reaches TARGET_SSIM, which is visually indistinguishable.

import sharp from 'sharp'

export const TARGET_SSIM = 0.985
const QUALITIES = [80, 84, 88, 90, 92, 94, 96]
const WEBP_OPTIONS = { effort: 6, smartSubsample: true }

// Mean SSIM over 8x8 blocks of two same-sized greyscale buffers.
export function ssim(a, b, width, height) {
  const C1 = (0.01 * 255) ** 2
  const C2 = (0.03 * 255) ** 2
  const B = 8
  let total = 0
  let blocks = 0
  for (let y = 0; y + B <= height; y += B) {
    for (let x = 0; x + B <= width; x += B) {
      let meanA = 0
      let meanB = 0
      for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) {
        const k = (y + j) * width + x + i
        meanA += a[k]
        meanB += b[k]
      }
      meanA /= B * B
      meanB /= B * B
      let varA = 0
      let varB = 0
      let cov = 0
      for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) {
        const k = (y + j) * width + x + i
        const da = a[k] - meanA
        const db = b[k] - meanB
        varA += da * da
        varB += db * db
        cov += da * db
      }
      varA /= B * B - 1
      varB /= B * B - 1
      cov /= B * B - 1
      total += ((2 * meanA * meanB + C1) * (2 * cov + C2)) / ((meanA ** 2 + meanB ** 2 + C1) * (varA + varB + C2))
      blocks++
    }
  }
  return blocks ? total / blocks : 1
}

const greyscale = input => sharp(input).flatten({ background: '#ffffff' }).greyscale().raw().toBuffer({ resolveWithObject: true })

// Returns { buffer, quality, ssim, width, height } for `source` resized to `width`.
export async function encodeWebp(source, width) {
  const resized = await sharp(source).rotate().resize({ width, withoutEnlargement: true }).png().toBuffer()
  const reference = await greyscale(resized)
  let best
  for (const quality of QUALITIES) {
    const buffer = await sharp(resized).webp({ ...WEBP_OPTIONS, quality }).toBuffer()
    const candidate = await greyscale(buffer)
    const score = ssim(reference.data, candidate.data, reference.info.width, reference.info.height)
    best = { buffer, quality, ssim: score, width: reference.info.width, height: reference.info.height }
    if (score >= TARGET_SSIM) break
  }
  return best
}
