import { DocIcon } from '@/components/DocIcon'

/**
 * Audience banner for the "Report bugs and issues" page. Two tones:
 * - "community": neutral, for everyone outside the managed Cloud.
 * - "support": orange/netbird accent, for paying NetBird Cloud customers.
 *
 * @param {'community'|'support'} [tone='community']
 * @param {string} [id] - Optional id so the banner can be a scroll target
 * @param {string} title
 * @param {string} [badge] - Small pill (e.g. "Free", "Cloud customers")
 * @param {string} description
 * @param {Array<{label: string, href: string}>} [links] - Bullet links to the
 *   section's channels / anchors.
 */
export function SupportBanner({
  tone = 'community',
  id,
  title,
  badge,
  description,
  links = [],
}) {
  return (
    <section id={id} className="not-prose support-panel" data-tone={tone}>
      {badge && <span className="mono-label">{badge}</span>}
      {title && <h2>{title}</h2>}
      {description && <p>{description}</p>}
      {links.length > 0 && (
        <ul>
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href}>
                {link.label}
                <DocIcon name="arrow" size={16} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
