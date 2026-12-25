import Head from 'next/head'
import { useMemo } from 'react'
import { Router, useRouter } from 'next/router'
import { MDXProvider } from '@mdx-js/react'

import * as mdxComponents from '@/components/mdx'
import { useMobileNavigationStore } from '@/components/MobileNavigation'

import '@/styles/tailwind.css'
import 'focus-visible'
import { Layout } from '@/components/Layout'

import '@/styles/dusk.css'
import '@/styles/navigation.css'
import '@/styles/search.css'
import '@/styles/article.css'
import '@/styles/layout.css'
import '@/styles/home.css'
import '@/styles/help.css'
import { dom } from '@fortawesome/fontawesome-svg-core'
import { AnnouncementBannerProvider } from '@/components/announcement-banner/AnnouncementBannerProvider'
import { ImageZoom } from '@/components/ImageZoom'
import { MatomoTagManager } from '@/components/Matomo'
import { GoogleTagManager } from '@/components/GoogleTagManager'
import {
  CookieConsentProvider,
  useCookieConsent,
} from '@/components/cookie-consent/CookieConsentProvider'
import { CookieConsent } from '@/components/cookie-consent/CookieConsent'

function onRouteChange() {
  useMobileNavigationStore.getState().close()
}

Router.events.on('routeChangeStart', onRouteChange)
Router.events.on('hashChangeStart', onRouteChange)

function AppInner({ Component, pageProps }) {
  const { route } = useRouter()
  const siteName = route.startsWith('/ipa/') ? 'Netbird API' : 'Netbird Docs'
  const pageTitle =
    !pageProps.title || route === '/introduction'
      ? siteName
      : route === '/ipa/introduction'
      ? pageProps.title
      : `${pageProps.title} · ${siteName}`
  const tableOfContents = useMemo(
    () => collectHeadings(pageProps.sections),
    [pageProps.sections]
  )
  const { isAccepted } = useCookieConsent()
  const lastUpdated = pageProps.lastUpdated

  return (
    <>
      <MatomoTagManager consentGiven={isAccepted} />
      <GoogleTagManager consentGiven={isAccepted} />
      <Head>
        <style>{dom.css()}</style>
        <title>{pageTitle}</title>
        <meta
          property="og:image"
          content="https://docs.netbird.io/docs-static/brand/netbird.jpg"
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="description" content={pageProps.description} />
        {lastUpdated && (
          <meta property="article:modified_time" content={lastUpdated} />
        )}
        {lastUpdated && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'TechArticle',
                headline: pageProps.title,
                description: pageProps.description,
                dateModified: lastUpdated,
              }),
            }}
          />
        )}
      </Head>
      <AnnouncementBannerProvider>
        <MDXProvider components={mdxComponents}>
          <Layout title={pageProps.title} tableOfContents={tableOfContents}>
            <Component {...pageProps} />
          </Layout>
        </MDXProvider>
      </AnnouncementBannerProvider>
      <ImageZoom />
      <CookieConsent />
    </>
  )
}

export default function App(props) {
  return (
    <CookieConsentProvider>
      <AppInner {...props} />
    </CookieConsentProvider>
  )
}

function collectHeadings(sections = []) {
  const output = []
  for (const { tagName, title, id, tag } of sections) {
    if (tagName === 'h2') {
      output.push({ id, title, tag, children: [] })
    } else if (tagName === 'h3') {
      if (!output.length) {
        throw new Error(
          'Cannot add `h3` to table of contents without a preceding `h2`'
        )
      }
      output.at(-1).children.push({ id, title, tag })
    }
  }
  return output
}
