import Link from 'next/link'

import { DocIcon } from '@/components/DocIcon'
import { Heading } from '@/components/Heading'

// Monochrome inline SVG icons. They use `currentColor` so they inherit the
// card's text color and work in both light and dark mode. These are recreated
// here on purpose — we do not reference the bundled asset IDs from the design
// mock, which would not resolve in this project.
const icons = {
  laptop: (
    <>
      <rect x="4" y="5" width="16" height="11" rx="1.5" />
      <path d="M2 20h20" />
    </>
  ),
  cloud: (
    <path d="M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.5A3.5 3.5 0 0 1 17 18H7Z" />
  ),
  server: (
    <>
      <rect x="4" y="4" width="16" height="6" rx="1.5" />
      <rect x="4" y="14" width="16" height="6" rx="1.5" />
      <path d="M8 7h.01M8 17h.01" />
    </>
  ),
  firewall: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <path d="M3 10h18M3 14h18M12 5v5M8 10v4M16 10v4M12 14v5" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.5 2.5 15 0 18M12 3c-2.5 2.5-2.5 15 0 18" />
    </>
  ),
  shield: <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z" />,
  terminal: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M7 10l3 2-3 2M13 15h4" />
    </>
  ),
  windows: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="0.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="0.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="0.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="0.5" />
    </>
  ),
  android: (
    <>
      <path d="M6 12a6 6 0 0 1 12 0v6a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-6Z" />
      <path d="M8.5 6.5 7.2 4.6M15.5 6.5l1.3-1.9" />
      <path d="M9.5 11.5h.01M14.5 11.5h.01" />
    </>
  ),
  mobile: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M11 18h2" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
      <path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
    </>
  ),
}

function TileIcon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      {icons[name] ?? icons.gear}
    </svg>
  )
}

function TroubleshootingCard({ item }) {
  return (
    <div className="help-card">
      <h3>
        <TileIcon name={item.icon} />
        {item.href ? (
          <Link href={item.href}>
            {item.title} <DocIcon name="arrow" />
          </Link>
        ) : (
          item.title
        )}
      </h3>
      {item.description && <p>{item.description}</p>}
      {item.chips?.length > 0 && (
        <div className="help-links">
          {item.chips.map((chip) => (
            <Link href={chip.href} key={chip.href}>
              {chip.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export function TroubleshootingTiles({ title, id, description, items }) {
  return (
    <section className="my-10">
      {title && (
        <Heading level={2} id={id} anchor={!!id}>
          {title}
        </Heading>
      )}
      {description && <p>{description}</p>}
      <div className="not-prose docs-tiles help-tiles">
        {items.map((item) => (
          <TroubleshootingCard key={item.title} item={item} />
        ))}
      </div>
    </section>
  )
}
