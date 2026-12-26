import Link from 'next/link'
import { useRouter } from 'next/router'
import clsx from 'clsx'

import { DocIcon } from '@/components/DocIcon'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { NavigationAPI, apiNavigation } from '@/components/NavigationAPI'
import { NavigationDocs, docsNavigation } from '@/components/NavigationDocs'
import { MobileOutline, PageOutline } from '@/components/PageOutline'
import { findBranch } from '@/components/NavigationState'
import { Prose } from '@/components/Prose'
import { AnnouncementBanner } from '@/components/announcement-banner/AnnouncementBanner'
import { useAnnouncements } from '@/components/announcement-banner/AnnouncementBannerProvider'
import { useCookieConsent } from '@/components/cookie-consent/CookieConsentProvider'

function Breadcrumbs({ api, pathname }) {
  const path = pathname.replace(/^\/ipa\//, '/api/')
  const trail = findBranch(api ? apiNavigation : docsNavigation, path) || []

  return (
    <nav className="breadcrumbs mono-label" aria-label="Breadcrumb">
      <Link href={api ? '/api' : '/'}>{api ? 'API reference' : 'Docs'}</Link>
      {trail.slice(0, -1).map(({ title, href }) => (
        <span key={title}>
          <DocIcon name="chevron" size={13} />
          {href && href !== path ? <Link href={href}>{title}</Link> : title}
        </span>
      ))}
    </nav>
  )
}

export function Layout({ children, title, tableOfContents }) {
  const { pathname } = useRouter()
  const { bannerHeight } = useAnnouncements()
  const { showConsent } = useCookieConsent()
  const home = pathname === '/introduction' || pathname === '/'
  const api = pathname.startsWith('/ipa/')
  const resource = pathname.startsWith('/ipa/resources/')
  const hasOutline = !home && !resource

  return (
    <div
      className="docs-site"
      inert={showConsent}
      style={{ '--banner-height': `${bannerHeight}px` }}
    >
      <a className="skip-link mono-label" href="#main">
        Skip to content
      </a>
      <AnnouncementBanner />
      <Header api={api} tableOfContents={tableOfContents} />
      <div
        className={clsx('site-frame site-body', hasOutline && 'has-outline')}
      >
        <aside className="site-sidebar">
          {api ? (
            <NavigationAPI tableOfContents={tableOfContents} />
          ) : (
            <NavigationDocs />
          )}
        </aside>
        <div className={clsx('page-column', home && 'home-column')}>
          <main id="main" tabIndex={-1}>
            {home ? (
              children
            ) : (
              <>
                <Breadcrumbs api={api} pathname={pathname} />
                {hasOutline && (
                  <MobileOutline key={pathname} items={tableOfContents} />
                )}
                <Prose as="article">
                  {resource && <h1>{title}</h1>}
                  {children}
                </Prose>
              </>
            )}
          </main>
          <Footer home={home} />
        </div>
        {hasOutline && <PageOutline key={pathname} items={tableOfContents} />}
      </div>
    </div>
  )
}
