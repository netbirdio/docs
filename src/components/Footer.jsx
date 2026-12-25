import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faDiscord,
  faGithub,
  faXTwitter,
} from '@fortawesome/free-brands-svg-icons'

import { DocIcon } from '@/components/DocIcon'
import { apiNavigation, flattenNavItems } from '@/components/NavigationAPI'
import { docsNavigation } from '@/components/NavigationDocs'
import { PageTools } from '@/components/PageOutline'
import { useCookieConsent } from '@/components/cookie-consent/CookieConsentProvider'

function Feedback() {
  const [answer, setAnswer] = useState(null)

  return (
    <div className="feedback" aria-live="polite">
      {answer ? (
        <>
          <DocIcon name="check" />
          Thanks for your feedback.
          {answer === 'no' && (
            <Link href="/help/community-support">Get help</Link>
          )}
        </>
      ) : (
        <>
          <span>Was this page helpful?</span>
          <button
            className="mono-label"
            type="button"
            onClick={() => setAnswer('yes')}
          >
            Yes
          </button>
          <button
            className="mono-label"
            type="button"
            onClick={() => setAnswer('no')}
          >
            No
          </button>
        </>
      )}
    </div>
  )
}

function PageLink({ page, previous = false }) {
  return (
    <Link className={previous ? 'previous-page' : 'next-page'} href={page.href}>
      <span className="mono-label">
        {previous && <DocIcon name="back" size={16} />}
        {previous ? 'Previous' : 'Next'}
        {!previous && <DocIcon name="arrow" size={16} />}
      </span>
      {page.title}
    </Link>
  )
}

// Several guides also appear in Help. Navigate in reading order, once per URL.
function readingOrder(groups, introduction) {
  const pages = [{ title: 'Introduction', href: introduction }]
  const seen = new Set([introduction])
  for (const link of flattenNavItems(groups, true)) {
    if (link.href.startsWith('/') && !seen.has(link.href)) {
      seen.add(link.href)
      pages.push(link)
    }
  }
  return pages
}

const docs = readingOrder(docsNavigation, '/')
const api = readingOrder(apiNavigation, '/api')

function PageNavigation({ pathname }) {
  const pages = pathname.startsWith('/ipa/') ? api : docs
  const href =
    pathname.replace(/^\/ipa\//, '/api/').replace(/\/introduction$/, '') || '/'
  const index = pages.findIndex((page) => page.href === href)
  if (index === -1) return null

  return (
    <nav aria-label="Related pages" className="page-navigation">
      {pages[index - 1] && <PageLink page={pages[index - 1]} previous />}
      {pages[index + 1] && <PageLink page={pages[index + 1]} />}
    </nav>
  )
}

export function Footer({ home }) {
  const { pathname } = useRouter()
  const { openCookieSettings } = useCookieConsent()

  return (
    <footer className="site-footer">
      {!home && <PageNavigation pathname={pathname} />}
      <div className="page-actions">
        <Feedback key={pathname} />
        <PageTools />
      </div>
      <div className="small-print">
        <span>© {new Date().getFullYear()} Netbird</span>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={openCookieSettings}
        >
          Cookie settings
        </button>
        <div className="social-links">
          <a href="https://x.com/netbird" aria-label="Netbird on X">
            <FontAwesomeIcon icon={faXTwitter} />
          </a>
          <a
            href="https://github.com/netbirdio/netbird"
            aria-label="Netbird on GitHub"
          >
            <FontAwesomeIcon icon={faGithub} />
          </a>
          <a href="/discord-url" aria-label="Netbird on Discord">
            <FontAwesomeIcon icon={faDiscord} />
          </a>
        </div>
      </div>
    </footer>
  )
}
