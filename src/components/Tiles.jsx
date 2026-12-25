import Link from 'next/link'

import { DocIcon } from '@/components/DocIcon'
import { Heading } from '@/components/Heading'

export function Tiles({ title, id, description, items }) {
  return (
    <div className={title || description ? 'my-10' : undefined}>
      {title && (
        <Heading level={2} id={id} anchor={!!id}>
          {title}
        </Heading>
      )}
      {description && <p>{description}</p>}
      <div className="not-prose docs-tiles">
        {items.map((item) => (
          <Link key={item.href} href={item.href} className="docs-tile">
            <h3>{item.name}</h3>
            <DocIcon name="arrow" />
            <p>{item.description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
