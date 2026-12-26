import { createContext, useCallback, useContext, useState } from 'react'
import { useRouter } from 'next/router'
import { useLocalStorage } from '@/hooks/useLocalStorage'

const STORAGE_KEY = 'cookie-consent'
const CONSENT_EXPIRY_DAYS = 180

const TRACKING_COOKIE_PREFIXES = [
  '_ga',
  '_gid',
  '_hj',
  '_clck',
  '_clsk',
  '_gcl_',
  '_pk_',
  '__hst',
  'hubspotutk',
  'messagesUtk',
]

const CookieConsentContext = createContext({
  isAccepted: false,
  isDeclined: false,
  needsChoice: false,
  showConsent: false,
  acceptCookies: () => {},
  declineCookies: () => {},
  openCookieSettings: () => {},
  closeCookieSettings: () => {},
})

function parseConsent(raw) {
  const saved = JSON.parse(raw)
  if (
    !['accepted', 'declined'].includes(saved?.value) ||
    !(saved.expires > Date.now())
  ) {
    return null
  }
  return saved
}

function choice(value) {
  return { value, expires: Date.now() + CONSENT_EXPIRY_DAYS * 86400000 }
}

function removeTrackingCookies() {
  const cookieNames = document.cookie
    .split(';')
    .map((cookie) => cookie.split('=')[0].trim())
    .filter(Boolean)

  for (const name of cookieNames) {
    if (!TRACKING_COOKIE_PREFIXES.some((prefix) => name.startsWith(prefix))) {
      continue
    }

    const expiredCookie = `${name}=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`
    document.cookie = expiredCookie
    document.cookie = `${expiredCookie}; domain=${window.location.hostname}`
    if (
      window.location.hostname === 'netbird.io' ||
      window.location.hostname.endsWith('.netbird.io')
    ) {
      document.cookie = `${expiredCookie}; domain=.netbird.io`
    }
  }
}

export function CookieConsentProvider({ children }) {
  const router = useRouter()
  const [saved, setConsent, hydrated] = useLocalStorage(
    STORAGE_KEY,
    null,
    parseConsent
  )
  const [settingsOpen, setSettingsOpen] = useState(false)
  const isLegalPage =
    router.pathname.startsWith('/privacy') ||
    router.pathname.startsWith('/terms')
  // Keep the server-rendered page usable if the client scripts never run.
  const needsChoice = hydrated && !saved && !isLegalPage
  const consent = saved?.value

  const acceptCookies = useCallback(() => {
    setConsent(choice('accepted'))
    setSettingsOpen(false)
  }, [setConsent])

  const declineCookies = useCallback(() => {
    const trackersWereActive = consent === 'accepted'

    setConsent(choice('declined'))
    setSettingsOpen(false)

    removeTrackingCookies()

    // Scripts already loaded by an accepted visitor cannot be reliably
    // unloaded. Reload into the persisted declined state so no optional
    // analytics script is mounted again.
    if (trackersWereActive) {
      window._paq = window._paq || []
      window._paq.push(['forgetConsentGiven'])
      window._paq.push(['deleteCookies'])
      window.location.reload()
    }
  }, [consent, setConsent])

  const openCookieSettings = useCallback(() => {
    setSettingsOpen(true)
  }, [])

  return (
    <CookieConsentContext.Provider
      value={{
        isAccepted: consent === 'accepted',
        isDeclined: consent === 'declined',
        needsChoice,
        showConsent: needsChoice || settingsOpen,
        acceptCookies,
        declineCookies,
        openCookieSettings,
        closeCookieSettings: () => setSettingsOpen(false),
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  )
}

export function useCookieConsent() {
  return useContext(CookieConsentContext)
}
