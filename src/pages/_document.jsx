import { Head, Html, Main, NextScript } from 'next/document'

// Apply the saved reading preference before first paint. Dusk is the default.
const modeScript = `
  function updateMode() {
    try {
      document.documentElement.classList.toggle('dark', localStorage.isDarkMode !== 'false')
    } catch {}
  }
  updateMode()
  window.addEventListener('storage', updateMode)
`

export default function Document() {
  return (
    <Html lang="en" className="dark">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
        <link rel="icon" href="/docs-static/img/favicon.ico" sizes="any" />
        <link
          rel="icon"
          href="/docs-static/brand/icon.png"
          type="image/png"
          sizes="192x192"
        />
        <link rel="apple-touch-icon" href="/docs-static/brand/apple-icon.png" />
        <link
          rel="preload"
          href="/docs-static/brand/fonts/TimelessGrotesk-Regular.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/docs-static/brand/fonts/GeistMono-Latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
