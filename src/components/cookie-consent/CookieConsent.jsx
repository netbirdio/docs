import { useCookieConsent } from '@/components/cookie-consent/CookieConsentProvider'
import { Button } from '@/components/Button'

export function CookieConsent() {
  const { showConsent, acceptCookies, declineCookies } = useCookieConsent()
  if (!showConsent) return null

  return (
    <section className="consent-bar" aria-label="Cookie settings">
      <div className="site-frame consent-inner">
        <p>
          We use cookies for security, analytics, and marketing.{' '}
          <a
            href="https://netbird.io/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Privacy policy
          </a>
        </p>
        <div className="consent-actions">
          <Button type="button" variant="outline" onClick={declineCookies}>
            Required only
          </Button>
          <Button type="button" variant="secondary" onClick={acceptCookies}>
            Accept all
          </Button>
        </div>
      </div>
    </section>
  )
}
