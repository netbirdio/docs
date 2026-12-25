import {
  Description,
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from '@headlessui/react'
import { useCookieConsent } from '@/components/cookie-consent/CookieConsentProvider'
import { Button } from '@/components/Button'

export function CookieConsent() {
  const {
    needsChoice,
    showConsent,
    closeCookieSettings,
    isAccepted,
    isDeclined,
    acceptCookies,
    declineCookies,
  } = useCookieConsent()
  if (!showConsent) return null

  function choose(save) {
    save()
    if (needsChoice) {
      requestAnimationFrame(() => {
        document.getElementById('main')?.focus({ preventScroll: true })
      })
    }
  }

  return (
    <Dialog
      open
      onClose={closeCookieSettings}
      onKeyDown={(event) => {
        // Keep focus inside the initial prompt, even on repeated Escape.
        if (needsChoice && event.key === 'Escape') event.preventDefault()
      }}
      className="consent-dialog"
    >
      <DialogBackdrop className="dialog-shade" />
      <DialogPanel className="consent-panel">
        <DialogTitle tabIndex={-1} data-autofocus>
          We are using cookies
        </DialogTitle>
        <Description>
          We use our own cookies and third-party cookies to improve your
          experience, analyze traffic, and support security and marketing. Read
          our{' '}
          <a
            href="https://netbird.io/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            privacy policy
          </a>{' '}
          for more information.
        </Description>
        {(isAccepted || isDeclined) && (
          <p className="mono-label">
            {isAccepted ? 'All cookies accepted' : 'Required cookies only'}
          </p>
        )}
        <div className="consent-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={() => choose(declineCookies)}
          >
            Required only
          </Button>
          <Button type="button" onClick={() => choose(acceptCookies)}>
            Accept all
          </Button>
        </div>
      </DialogPanel>
    </Dialog>
  )
}
