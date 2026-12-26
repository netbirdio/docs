import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import { useCopy } from '@/hooks/useCopy'
import { DocIcon } from '@/components/DocIcon'
import {
  EDIT_ON_GITHUB_INDEX_ROUTES,
  MDX_PAGE_ROUTES,
} from '@/lib/edit-on-github-routes'

export function PageTools() {
  const { pathname } = useRouter()
  const isGenerated = pathname.startsWith('/ipa/resources/')
  const file =
    pathname +
    (EDIT_ON_GITHUB_INDEX_ROUTES.has(pathname) ? '/index.mdx' : '.mdx')

  const [result, copy] = useCopy()

  return (
    <div className="page-tools">
      <button
        type="button"
        aria-live="polite"
        onClick={() => copy(window.location.href)}
      >
        <DocIcon name={result === 'Copied' ? 'check' : 'link'} size={16} />
        {result || 'Copy link'}
      </button>
      {!isGenerated && MDX_PAGE_ROUTES.has(pathname) && (
        <>
          <a
            href={`https://github.com/netbirdio/docs/edit/main/src/pages${file}`}
          >
            <DocIcon name="pencil" size={16} />
            Edit on GitHub
          </a>
          <a
            href={`https://github.com/netbirdio/docs/commits/main/src/pages${file}`}
          >
            <DocIcon name="history" size={16} />
            View history
          </a>
        </>
      )}
    </div>
  )
}

function SectionLinks({ items, current, onJump }) {
  return (
    <ol>
      {items.map(({ id, title, children }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={current === id ? 'location' : undefined}
            onClick={onJump}
          >
            {title}
          </a>
          {children?.length > 0 && (
            <SectionLinks items={children} current={current} onJump={onJump} />
          )}
        </li>
      ))}
    </ol>
  )
}

export function MobileOutline({ items }) {
  const details = useRef(null)
  if (!items.length) return null
  return (
    <details className="mobile-outline" ref={details}>
      <summary className="mono-label">
        <DocIcon name="contents" size={16} />
        On this page
        <DocIcon name="down" size={15} />
      </summary>
      <SectionLinks
        items={items}
        onJump={() => {
          details.current.open = false
        }}
      />
    </details>
  )
}

export function PageOutline({ items }) {
  const [current, setCurrent] = useState(items[0]?.id)
  const [showTop, setShowTop] = useState(false)
  const list = useRef(null)

  useEffect(() => {
    const headings = items
      .flatMap((section) => [section, ...section.children])
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean)
    function update() {
      setShowTop(window.scrollY > 400)
      if (!headings.length) return
      const offset =
        parseFloat(getComputedStyle(headings[0]).scrollMarginTop) + 10
      const active = headings.findLast(
        (node) => node.getBoundingClientRect().top <= offset
      )
      setCurrent((active || headings[0]).id)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [items])

  // Keep the current section in view. The aside is the outline's scroller,
  // and its sticky heading covers the top of it.
  useEffect(() => {
    const active = list.current?.querySelector('[aria-current]')
    const scroller = list.current?.closest('.page-outline')
    if (!active || !scroller) return
    const top = list.current.previousElementSibling.getBoundingClientRect().bottom
    const bottom = scroller.getBoundingClientRect().bottom
    const row = active.getBoundingClientRect()
    if (row.top < top || row.bottom > bottom) {
      scroller.scrollTop += row.top - top - (bottom - top) / 3
    }
  }, [current])

  return (
    <aside className="page-outline">
      {items.length > 0 && (
        <nav aria-label="On this page">
          <div className="outline-heading mono-label">
            On this page
            {showTop && (
              <button
                type="button"
                onClick={() => window.scrollTo(0, 0)}
                aria-label="Back to top"
              >
                <DocIcon name="up" size={16} />
              </button>
            )}
          </div>
          <div className="outline-links" ref={list}>
            <SectionLinks items={items} current={current} />
          </div>
        </nav>
      )}
      <PageTools />
    </aside>
  )
}
