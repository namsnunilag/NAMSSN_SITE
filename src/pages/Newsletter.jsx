import { useCallback, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ImageOff, Newspaper } from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle'
import { archivedNewsletters, newsletters } from '../data/newsletters'
import { normalizeIssue } from '../components/newsletter/issues'
import NewsletterImage from '../components/newsletter/NewsletterImage'
import NewsletterReader from '../components/newsletter/NewsletterReader'

// Card covers are cropped previews, at most ~360px wide in the 3-column grid.
// On phones the slot is deliberately under-reported (60vw instead of ~92vw):
// 3x screens then get the 828px variant (still > 2x sharp) instead of the
// full-size page, which is only needed in the reader.
const CARD_SIZES = '(min-width: 1024px) 360px, (min-width: 640px) 50vw, 60vw'

const currentIssues = newsletters.map(issue => normalizeIssue(issue))
const archivedIssues = archivedNewsletters.map(issue => normalizeIssue(issue, '2025-26-'))
const allIssues = [...currentIssues, ...archivedIssues]

const pageCount = n => `${n} ${n === 1 ? 'page' : 'pages'}`

function IssueCard({ issue, onOpen, showDescription = false }) {
  const [coverFailed, setCoverFailed] = useState(false)
  const total = issue.pages.length
  const cover = issue.pages[0]

  return (
    <button
      type="button"
      onClick={() => onOpen(issue)}
      className="reveal group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md border border-gray-100 dark:border-gray-700 hover:border-brand-blue/20 transition-all duration-200 hover:-translate-y-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900"
    >
      {/* Cover: the first page, cropped */}
      <div className="h-64 bg-brand-blue/10 overflow-hidden relative">
        {cover && !coverFailed ? (
          <NewsletterImage
            page={cover}
            sizes={CARD_SIZES}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            style={issue.imagePosition ? { objectPosition: issue.imagePosition } : undefined}
            onError={() => setCoverFailed(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-brand-blue/40">
            <ImageOff size={32} aria-hidden="true" />
          </div>
        )}
        {total > 1 && (
          <span className="absolute top-3 right-3 bg-brand-orange text-white text-xs font-bold px-2.5 py-1 rounded-full shadow">
            {pageCount(total)}
          </span>
        )}
      </div>

      <div className="p-5">
        <span className="text-xs font-semibold text-brand-orange uppercase tracking-wider">{issue.week}</span>
        <h3 className="font-bold text-brand-blueDark dark:text-white mt-1 mb-1 group-hover:text-brand-blue transition-colors">
          {issue.title}
        </h3>
        <p className="text-gray-400 dark:text-gray-500 text-xs mb-2">{issue.date}</p>
        {showDescription && issue.description && (
          <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed line-clamp-2">{issue.description}</p>
        )}
        <p className="mt-3 text-brand-orange text-sm font-semibold group-hover:underline">
          Read issue ({pageCount(total)}) →
        </p>
      </div>
    </button>
  )
}

export default function Newsletter() {
  usePageTitle('Newsletter', 'Read the official NAMSSN UNILAG newsletter — covering events, academic updates, student achievements, and news from the mathematical sciences community at UNILAG.')

  // The open issue and page live in the URL (?issue=vol-3-no-5&page=2), so an
  // issue can be linked to directly and the phone's Back gesture closes the
  // reader instead of leaving the newsletter page.
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [archiveOpen, setArchiveOpen] = useState(false)

  const openSlug = searchParams.get('issue')
  const openIssue = openSlug ? allIssues.find(issue => issue.slug === openSlug && issue.pages.length) : null
  const requestedPage = Number.parseInt(searchParams.get('page') ?? '1', 10)
  const pageIndex = openIssue
    ? Math.min(Math.max((Number.isFinite(requestedPage) ? requestedPage : 1) - 1, 0), openIssue.pages.length - 1)
    : 0

  const openReader = issue => setSearchParams({ issue: issue.slug }, { state: { newsletterReader: true } })

  const closeReader = useCallback(() => {
    // Opened from this page: step back in history so Back/Forward stay tidy.
    // Opened from a shared link: just drop the query string.
    if (location.state?.newsletterReader) navigate(-1)
    else setSearchParams({}, { replace: true })
  }, [location.state, navigate, setSearchParams])

  const changePage = useCallback(
    index => {
      if (!openIssue) return
      const params = index > 0 ? { issue: openIssue.slug, page: String(index + 1) } : { issue: openIssue.slug }
      setSearchParams(params, { replace: true, state: location.state })
    },
    [location.state, openIssue, setSearchParams],
  )

  return (
    <div>

      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-blueDark to-brand-blue text-white py-20 px-4 text-center">
        <h1 className="hero-anim hero-anim-1 text-4xl md:text-5xl font-black mb-4">Newsletter</h1>
        <p className="hero-anim hero-anim-2 text-blue-100 max-w-xl mx-auto">
          Updates and highlights from the 2026/2027 session.
        </p>
      </section>

      {/* Grid */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto px-4">

          {currentIssues.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-20 h-20 rounded-full bg-brand-blue/10 flex items-center justify-center mb-4">
                <Newspaper size={36} className="text-brand-blue/40" />
              </div>
              <h3 className="text-xl font-bold text-gray-400 mb-2">2026/2027 newsletters are coming soon</h3>
              <p className="text-gray-400 text-sm max-w-sm">
                Previous issues remain available in the session archive below.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger">
              {currentIssues.map(issue => (
                <IssueCard key={issue.slug} issue={issue} onOpen={openReader} showDescription />
              ))}
            </div>
          )}

          <details className="mt-12 border-t border-gray-200 dark:border-gray-700 pt-6">
            <summary className="cursor-pointer text-lg font-bold text-brand-blueDark dark:text-white">Past Newsletters</summary>
            <details className="mt-4 ml-4" onToggle={e => setArchiveOpen(e.currentTarget.open)}>
              <summary className="cursor-pointer font-semibold text-gray-600 dark:text-gray-300">2025/2026 Session</summary>
              {/* Only rendered once opened, so closed archives download nothing. */}
              {archiveOpen && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6 stagger">
                  {archivedIssues.map(issue => (
                    <IssueCard key={issue.slug} issue={issue} onOpen={openReader} />
                  ))}
                </div>
              )}
            </details>
          </details>
        </div>
      </section>

      {openIssue && (
        <NewsletterReader
          key={openIssue.slug}
          issue={openIssue}
          pageIndex={pageIndex}
          onPageChange={changePage}
          onClose={closeReader}
        />
      )}
    </div>
  )
}
