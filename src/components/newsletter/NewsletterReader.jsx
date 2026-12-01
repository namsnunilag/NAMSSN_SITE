import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ImageOff,
  LoaderCircle,
  Maximize,
  Minimize,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import NewsletterImage, { preloadPage } from './NewsletterImage'

// Widest a page is drawn in "fit width" mode. Wide enough for comfortable body
// text on desktop, narrow enough that a line of the newsletter stays scannable.
const READ_WIDTH = 960
const PAGE_SIZES = `(min-width: ${READ_WIDTH + 48}px) ${READ_WIDTH}px, 100vw`
const FIT_STORAGE_KEY = 'namssn-newsletter-fit'
const SWIPE_DISTANCE = 60

const readStoredFit = () => {
  try {
    return localStorage.getItem(FIT_STORAGE_KEY) === 'page' ? 'page' : 'width'
  } catch {
    return 'width'
  }
}

const focusableIn = root =>
  [...root.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')].filter(
    el => el.getClientRects().length > 0,
  )

function ToolbarButton({ icon: Icon, label, text, onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-md px-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange ${className}`}
    >
      <Icon size={18} strokeWidth={2} aria-hidden="true" />
      {text && <span className="hidden md:inline">{text}</span>}
    </button>
  )
}

function PagerButton({ direction, disabled, onClick, compact = false, className = '' }) {
  const isPrev = direction === 'prev'
  const Icon = isPrev ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={isPrev ? 'Previous page' : 'Next page'}
      className={`inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-2 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange disabled:pointer-events-none disabled:opacity-25 sm:px-3 ${className}`}
    >
      {isPrev && <Icon size={20} aria-hidden="true" />}
      {!compact && <span className="hidden sm:inline">{isPrev ? 'Previous' : 'Next'}</span>}
      {!isPrev && <Icon size={20} aria-hidden="true" />}
    </button>
  )
}

function ReaderPage({ issue, page, index, total, fit, direction, onLoaded }) {
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  const imgRef = useRef(null)
  const hasSize = Boolean(page.width && page.height)

  const markLoaded = useCallback(() => {
    setStatus('loaded')
    onLoaded(page.src)
  }, [onLoaded, page.src])

  // Images already in the cache can finish before React attaches onLoad.
  useLayoutEffect(() => {
    const img = imgRef.current
    if (img?.complete && img.naturalWidth > 1) markLoaded()
  }, [attempt, markLoaded])

  // "Fit page" sizes the page so its full height fits between the toolbars.
  const width =
    fit === 'page' && hasSize
      ? `min(100%, ${READ_WIDTH}px, calc((100dvh - var(--nr-chrome)) * ${page.width / page.height}))`
      : `min(100%, ${READ_WIDTH}px)`

  return (
    <figure className="nr-page-in m-0 shrink-0" style={{ width, '--nr-from': `${direction * 28}px` }}>
      <div
        className="relative bg-white/[0.04] shadow-[0_12px_48px_-12px_rgba(0,0,0,0.7)]"
        style={
          hasSize
            ? { aspectRatio: `${page.width} / ${page.height}` }
            : status === 'loaded'
              ? undefined
              : { minHeight: '60vh' }
        }
      >
        {status !== 'error' && (
          <NewsletterImage
            key={attempt}
            imgRef={imgRef}
            page={page}
            sizes={PAGE_SIZES}
            alt={`${issue.title}, ${issue.week}: ${page.label} of ${total}`}
            loading="eager"
            fetchPriority="high"
            draggable={false}
            className={`block h-auto w-full select-none transition-opacity duration-200 ${
              status === 'loaded' ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={markLoaded}
            onError={() => setStatus('error')}
          />
        )}

        {status === 'loading' && (
          <div className="absolute inset-0 grid place-items-center" role="status">
            <span className="flex items-center gap-2 text-sm text-white/60">
              <LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
              Loading page {index + 1}…
            </span>
          </div>
        )}

        {status === 'error' && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center" role="alert">
            <div>
              <ImageOff size={32} className="mx-auto mb-3 text-white/40" aria-hidden="true" />
              <p className="font-semibold">This page couldn’t be loaded.</p>
              <p className="mt-1 text-sm text-white/55">Check your connection and try again.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStatus('loading')
                    setAttempt(a => a + 1)
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-brand-orange px-4 text-sm font-semibold text-white hover:bg-brand-orange/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <RotateCw size={16} aria-hidden="true" /> Try again
                </button>
                <a
                  href={encodeURI(page.src)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-semibold text-white/80 ring-1 ring-white/20 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
                >
                  <ExternalLink size={16} aria-hidden="true" /> Open image
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </figure>
  )
}

/**
 * Full-screen reader for one newsletter issue. Shows one page at a time,
 * at a readable width, with vertical scrolling inside the page.
 */
export default function NewsletterReader({ issue, pageIndex, onPageChange, onClose }) {
  const pages = issue.pages
  const total = pages.length
  const page = pages[pageIndex]
  const hasPrev = pageIndex > 0
  const hasNext = pageIndex < total - 1
  const isCustomLabel = page.label !== `Page ${pageIndex + 1}`

  const dialogRef = useRef(null)
  const scrollRef = useRef(null)
  const dragRef = useRef(null)
  const touchRef = useRef(null)
  const directionRef = useRef(0)
  const preloadsRef = useRef(new Map())
  // Whatever had focus when the reader opened (normally the issue card).
  // Captured on first render so StrictMode's dev re-mount can't overwrite it.
  const openerRef = useRef(typeof document !== 'undefined' ? document.activeElement : null)

  const [fit, setFit] = useState(readStoredFit)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const [loadedSrc, setLoadedSrc] = useState(null)
  const canFullscreen =
    typeof document !== 'undefined' && document.fullscreenEnabled && typeof document.documentElement.requestFullscreen === 'function'

  const goTo = useCallback(
    index => {
      if (index < 0 || index >= total || index === pageIndex) return
      directionRef.current = index > pageIndex ? 1 : -1
      onPageChange(index)
    },
    [onPageChange, pageIndex, total],
  )

  const toggleFit = () => {
    const next = fit === 'width' ? 'page' : 'width'
    setFit(next)
    try {
      localStorage.setItem(FIT_STORAGE_KEY, next)
    } catch {
      /* private mode: preference just isn't remembered */
    }
  }

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    else dialogRef.current?.requestFullscreen().catch(() => {})
  }

  // Open: lock background scroll and move focus into the reader.
  // Close: restore scroll, leave fullscreen, cancel unfinished preloads and
  // return focus to whatever opened the reader.
  useEffect(() => {
    const body = document.body
    const previouslyFocused = openerRef.current
    const previous = { overflow: body.style.overflow, paddingRight: body.style.paddingRight }
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    const preloads = preloadsRef.current

    body.style.overflow = 'hidden'
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
    scrollRef.current?.focus({ preventScroll: true })

    return () => {
      body.style.overflow = previous.overflow
      body.style.paddingRight = previous.paddingRight
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      preloads.forEach(cancel => cancel())
      preloads.clear()
      if (previouslyFocused instanceof HTMLElement && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true })
      }
    }
  }, [])

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === dialogRef.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  // While the reader is pinch-zoomed, let the browser handle every gesture
  // (panning around the zoomed page) and switch page swipes off.
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const onResize = () => setZoomed(viewport.scale > 1.01)
    onResize()
    viewport.addEventListener('resize', onResize)
    return () => viewport.removeEventListener('resize', onResize)
  }, [])

  // Each page starts at its top.
  useLayoutEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, left: 0 })
  }, [pageIndex])

  // Once the current page is on screen, fetch the next one in the background.
  useEffect(() => {
    if (loadedSrc !== page.src || !hasNext) return
    const next = pages[pageIndex + 1]
    if (!preloadsRef.current.has(next.src)) preloadsRef.current.set(next.src, preloadPage(next, PAGE_SIZES))
  }, [hasNext, loadedSrc, page.src, pageIndex, pages])

  useEffect(() => {
    const onKeyDown = e => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'Escape') {
        if (!document.fullscreenElement) {
          e.preventDefault()
          onClose()
        }
        return
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goTo(pageIndex - 1)
        return
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        goTo(pageIndex + 1)
        return
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const nodes = focusableIn(dialogRef.current)
        if (!nodes.length) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (e.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goTo, onClose, pageIndex])

  // Swipe left/right to turn pages. The page follows the finger, and resists
  // at the first and last page so the edge is felt, not just seen.
  const resetDrag = () => {
    const el = dragRef.current
    if (!el || !el.style.transform) return
    el.style.transition = 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)'
    el.style.transform = ''
    window.setTimeout(() => {
      if (el) el.style.transition = ''
    }, 240)
  }

  const onTouchStart = e => {
    if (e.touches.length !== 1 || zoomed || total < 2) {
      touchRef.current = null
      return
    }
    const t = e.touches[0]
    touchRef.current = { x: t.clientX, y: t.clientY, time: Date.now(), axis: null, dx: 0 }
  }

  const onTouchMove = e => {
    const start = touchRef.current
    if (!start) return
    if (e.touches.length !== 1) {
      touchRef.current = null
      resetDrag()
      return
    }
    const t = e.touches[0]
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (!start.axis) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return
      start.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y'
    }
    if (start.axis !== 'x') return
    start.dx = dx
    const atEdge = (dx > 0 && !hasPrev) || (dx < 0 && !hasNext)
    if (dragRef.current) dragRef.current.style.transform = `translateX(${dx * (atEdge ? 0.2 : 0.55)}px)`
  }

  const onTouchEnd = () => {
    const start = touchRef.current
    touchRef.current = null
    resetDrag()
    if (!start || start.axis !== 'x') return
    const quickFlick = Date.now() - start.time < 300 && Math.abs(start.dx) > 30
    if (Math.abs(start.dx) >= SWIPE_DISTANCE || quickFlick) goTo(pageIndex + (start.dx < 0 ? 1 : -1))
  }

  const pageStatus = `${isCustomLabel ? `${page.label}, ` : ''}page ${pageIndex + 1} of ${total}`

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="newsletter-reader-title"
      aria-describedby="newsletter-reader-meta"
      className="nr-fade-in fixed inset-0 z-[100] flex flex-col bg-[#0a1520] text-white [--nr-chrome:112px] sm:[--nr-chrome:160px]"
    >
      {/* Top bar: what you're reading, view controls, close */}
      <div className="flex h-14 shrink-0 items-center gap-1 border-b border-white/10 pl-4 pr-1.5 sm:gap-2 sm:pl-6 sm:pr-3">
        <div className="min-w-0 flex-1">
          <p
            id="newsletter-reader-meta"
            className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-orange"
          >
            {issue.week} · {issue.date}
          </p>
          <h2 id="newsletter-reader-title" className="truncate text-sm font-semibold text-white/95 sm:text-[15px]">
            {issue.title}
          </h2>
        </div>
        <ToolbarButton
          icon={fit === 'width' ? ZoomOut : ZoomIn}
          label={fit === 'width' ? 'Fit whole page on screen' : 'Fit page to width for reading'}
          text={fit === 'width' ? 'Fit page' : 'Fit width'}
          onClick={toggleFit}
        />
        {canFullscreen && (
          <ToolbarButton
            icon={isFullscreen ? Minimize : Maximize}
            label={isFullscreen ? 'Exit full screen' : 'Full screen'}
            onClick={toggleFullscreen}
          />
        )}
        <span className="mx-1 hidden h-6 w-px bg-white/15 sm:block" aria-hidden="true" />
        <ToolbarButton icon={X} label="Close newsletter" text="Close" onClick={onClose} />
      </div>

      {/* Reading area */}
      <div
        ref={scrollRef}
        tabIndex={0}
        role="region"
        aria-label={`Newsletter ${pageStatus}`}
        className="relative flex-1 overflow-y-auto overflow-x-hidden overscroll-contain focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-orange/50"
        style={{ touchAction: zoomed ? 'auto' : 'pan-y pinch-zoom' }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
      >
        <div className={`flex min-h-full justify-center sm:px-6 sm:py-6 ${fit === 'page' ? 'items-center' : 'items-start'}`}>
          <div ref={dragRef} className="flex w-full justify-center">
            <ReaderPage
              key={page.src}
              issue={issue}
              page={page}
              index={pageIndex}
              total={total}
              fit={fit}
              direction={directionRef.current}
              onLoaded={setLoadedSrc}
            />
          </div>
        </div>
      </div>

      {/* Large screens: page-turn buttons in the margins beside the page */}
      {total > 1 && (
        <div className="hidden xl:block">
          <PagerButton
            compact
            direction="prev"
            disabled={!hasPrev}
            onClick={() => goTo(pageIndex - 1)}
            className="fixed left-5 top-1/2 h-12 w-12 -translate-y-1/2 bg-white/5 ring-1 ring-white/10"
          />
          <PagerButton
            compact
            direction="next"
            disabled={!hasNext}
            onClick={() => goTo(pageIndex + 1)}
            className="fixed right-5 top-1/2 h-12 w-12 -translate-y-1/2 bg-white/5 ring-1 ring-white/10"
          />
        </div>
      )}

      {/* Bottom bar: page controls and counter */}
      <nav
        aria-label="Newsletter pages"
        className="flex h-14 shrink-0 items-center justify-between gap-2 border-t border-white/10 px-1.5 sm:px-4"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {total > 1 ? (
          <PagerButton direction="prev" disabled={!hasPrev} onClick={() => goTo(pageIndex - 1)} />
        ) : (
          <span className="w-11" aria-hidden="true" />
        )}

        <div className="flex min-w-0 flex-col items-center">
          {total > 1 && total <= 12 && (
            <div className="flex items-center">
              {pages.map((p, i) => (
                <button
                  key={p.src}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to ${p.label === `Page ${i + 1}` ? `page ${i + 1}` : `${p.label} (page ${i + 1})`}`}
                  aria-current={i === pageIndex ? 'page' : undefined}
                  className="group px-1 py-2 focus-visible:outline-none"
                >
                  <span
                    className={`block h-1 rounded-full transition-all duration-200 group-focus-visible:ring-2 group-focus-visible:ring-brand-orange group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[#0a1520] ${
                      i === pageIndex ? 'w-7 bg-brand-orange' : 'w-4 bg-white/25 group-hover:bg-white/50'
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
          <p className="truncate text-xs tabular-nums text-white/65">
            {isCustomLabel && <span className="text-white/85">{page.label} · </span>}
            Page <span className="font-semibold text-white">{pageIndex + 1}</span> of {total}
          </p>
        </div>

        {total > 1 ? (
          <PagerButton direction="next" disabled={!hasNext} onClick={() => goTo(pageIndex + 1)} />
        ) : (
          <span className="w-11" aria-hidden="true" />
        )}
      </nav>

      <p className="sr-only" aria-live="polite">
        {pageStatus}
      </p>
    </div>,
    document.body,
  )
}
