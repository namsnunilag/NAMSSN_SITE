import originals from '../data/imageOriginals.json'

// If an optimised image (WebP or small logo) fails to load, retry it once with
// the full-quality original listed in imageOriginals.json, which
// scripts/optimize-images.mjs generates.
//
// Returns true when a retry has started. Callers that show a placeholder on
// error should only do so when this returns false:
//   onError={event => { if (!retryWithOriginal(event)) setFailed(true) }}
export function retryWithOriginal(event) {
  const img = event.currentTarget
  if (img.dataset.triedOriginal) return false
  const path = decodeURIComponent(new URL(img.src, window.location.href).pathname)
  const original = originals[path]
  if (!original) return false
  img.dataset.triedOriginal = 'true'
  img.src = original
  return true
}
