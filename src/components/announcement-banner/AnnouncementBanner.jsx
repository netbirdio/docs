import { useLayoutEffect, useRef } from 'react'
import Link from 'next/link'
import { DocIcon } from '@/components/DocIcon'

import { useAnnouncements } from '@/components/announcement-banner/AnnouncementBannerProvider'
import { useCustomQueryURL } from '@/hooks/useCustomQueryURL'

function AnnouncementItem({ announcement, onClose }) {
  const announcementLink = useCustomQueryURL(announcement.link || '')
  const bannerRef = useRef(null)
  const { setBannerHeight } = useAnnouncements()
  // The last word stays with the arrow, so the arrow never wraps on its own.
  const linkWords = String(announcement.linkText || '').trim().split(/\s+/)
  const lastLinkWord = linkWords.pop()

  useLayoutEffect(() => {
    const banner = bannerRef.current
    // Text wrapping and viewport changes can make the banner taller on phones.
    const updateHeight = () =>
      setBannerHeight(banner.getBoundingClientRect().height)
    updateHeight()
    const observer = new ResizeObserver(updateHeight)
    observer.observe(banner)

    return () => {
      observer.disconnect()
      setBannerHeight(0)
    }
  }, [setBannerHeight])

  return (
    <div
      id="announcement-banner"
      ref={bannerRef}
      className="fixed inset-x-0 top-0 z-50 flex min-h-11 items-center justify-center border-b border-[var(--rule-strong)] bg-[var(--raised)] px-4 py-2 text-sm text-[var(--ink)]"
    >
      <div className="min-w-0 max-w-full pr-12 leading-relaxed md:flex md:items-center md:gap-1 md:leading-snug">
        {announcement.tag ? (
          <span className="mono-label mr-2 inline-block whitespace-nowrap bg-netbird px-2 py-0.5 text-black">
            {announcement.tag}
          </span>
        ) : null}
        {/* In the desktop row the text wraps first, so a link that fits stays on
            one line; a link too long for the banner wraps between words. */}
        <span className="mr-2 md:shrink-[100]">{announcement.text}</span>
        {announcement.link ? (
          <Link
            href={announcementLink}
            target={announcement.isExternal ? '_blank' : undefined}
            className="inline-block max-w-full break-words underline underline-offset-4"
            title={announcement.linkAlt}
          >
            {linkWords.length ? `${linkWords.join(' ')} ` : null}
            <span className="whitespace-nowrap">
              {lastLinkWord}
              <DocIcon
                name="arrow"
                size={15}
                className="ml-1 inline-block align-[-0.2em]"
              />
            </span>
          </Link>
        ) : null}
      </div>
      {announcement.closeable ? (
        <button
          type="button"
          onClick={() => onClose(announcement.hash)}
          className="icon-button absolute right-2 top-1/2 -translate-y-1/2"
          aria-label="Dismiss announcement"
        >
          <DocIcon name="close" />
        </button>
      ) : null}
    </div>
  )
}

export function AnnouncementBanner() {
  const { announcements, closeAnnouncement } = useAnnouncements()

  if (!announcements) {
    return null
  }

  const openAnnouncements = announcements.filter((a) => a.isOpen)

  if (openAnnouncements.length === 0) {
    return null
  }

  // Show the first open announcement
  const announcement = openAnnouncements[0]

  return (
    <AnnouncementItem announcement={announcement} onClose={closeAnnouncement} />
  )
}
