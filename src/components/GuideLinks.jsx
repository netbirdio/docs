import Link from 'next/link'
import { DocIcon } from '@/components/DocIcon'

export function GuideLinks({ links }) {
  return (
    <ul className="guide-links">
      {links.map(([href, title]) => (
        <li key={href}>
          <Link href={href}>
            {title} <DocIcon name="arrow" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
