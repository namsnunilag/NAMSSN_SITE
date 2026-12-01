import { useEffect, useRef } from 'react'

// A transparent 1x1 GIF. Swapping it in cancels an in-flight download without
// firing an error event (an empty src would).
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

// Stops the browser from finishing a download for an image that is no longer
// on screen (closed reader, page change, navigating away from /newsletter).
function abortImage(img, source) {
  if (source) source.srcset = ''
  if (!img) return
  if (img.complete && img.naturalWidth) return // already loaded: nothing to cancel
  img.srcset = ''
  img.src = BLANK
}

/**
 * Responsive newsletter page image: optimized WebP variants with the original
 * file as the fallback for browsers without WebP support.
 */
export default function NewsletterImage({
  page,
  sizes,
  alt,
  className,
  style,
  loading = 'lazy',
  fetchPriority,
  onLoad,
  onError,
  imgRef: externalRef,
  ...rest
}) {
  const imgRef = useRef(null)
  const sourceRef = useRef(null)

  // Runs on unmount only. Callers key this component by page, so a different
  // page always mounts a fresh element rather than changing src in place.
  // The isConnected check matters: React StrictMode (dev) simulates an
  // unmount while the element is still on the page. Only cancel downloads for
  // elements that have really been removed, or every image ends up blank.
  useEffect(() => {
    const img = imgRef.current
    const source = sourceRef.current
    return () => {
      if (img?.isConnected) return
      abortImage(img, source)
    }
  }, [])

  const setRef = node => {
    imgRef.current = node
    if (typeof externalRef === 'function') externalRef(node)
    else if (externalRef) externalRef.current = node
  }

  return (
    <picture>
      {page.srcSet && <source ref={sourceRef} type="image/webp" srcSet={page.srcSet} sizes={sizes} />}
      <img
        ref={setRef}
        src={page.src}
        alt={alt}
        width={page.width}
        height={page.height}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
        className={className}
        style={style}
        onLoad={onLoad}
        onError={onError}
        {...rest}
      />
    </picture>
  )
}

// Warms the cache for the page the reader is most likely to show next.
// Returns a function that cancels the download if it is no longer needed.
export function preloadPage(page, sizes) {
  if (typeof window === 'undefined') return () => {}
  const img = new window.Image()
  img.decoding = 'async'
  if ('fetchPriority' in img) img.fetchPriority = 'low'
  if (page.srcSet) {
    img.sizes = sizes
    img.srcset = page.srcSet
  }
  img.src = page.src
  return () => abortImage(img)
}
