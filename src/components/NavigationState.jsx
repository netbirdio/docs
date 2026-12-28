import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import clsx from 'clsx'

import { Tag } from '@/components/Tag'

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      className="side-nav-chevron"
      viewBox="0 0 20 20"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <path d="m8 5 5 5-5 5" />
    </svg>
  )
}

// A guide can also appear as a related link in Help. Expand and highlight
// one branch, preferring the actual page over a group with the same URL.
export function findBranch(items, pathname) {
  for (const item of items) {
    const branch = item.links && findBranch(item.links, pathname)
    if (branch) return [item, ...branch]
    if (item.href === pathname) return [item]
  }
}

function MobileLinks({ api }) {
  return (
    <div className="side-nav-mobile">
      <Link href={api ? '/' : '/api'}>{api ? 'Docs' : 'API'}</Link>
      <Link href="https://netbird.io/knowledge-hub/">Learn</Link>
      <Link href="/help/community-support">Support</Link>
      <Link href="https://netbird.io/">Home</Link>
      <Link href="https://github.com/netbirdio/netbird">GitHub</Link>
      <Link href="https://app.netbird.io/">Sign in</Link>
    </div>
  )
}

function NavigationItem({ item, branch, pathname, sections, topLevel }) {
  const router = useRouter()
  const { href, title, links } = item
  const active = branch.includes(item)
  const current = branch.at(-1) === item
  const section = topLevel && !item.featured && !!links
  const [open, setOpen] = useState(active || (item.isOpen ?? section))
  const activePage = active ? pathname : null
  const [previousPage, setPreviousPage] = useState(activePage)

  // Reveal a newly selected page while retaining the other open branches.
  if (activePage !== previousPage) {
    setPreviousPage(activePage)
    if (active) setOpen(true)
  }

  const toggle = () => setOpen(!open)
  const label = (
    <>
      <span>{title}</span>
      {item.badge && <span className="side-nav-badge">{item.badge}</span>}
    </>
  )

  // The group label can take desktop readers straight to its first guide.
  // The disclosure button always expands in place, including in the drawer.
  const firstPage = links?.[0]?.href
  const separateToggle = href || firstPage
  function toggleGroup() {
    toggle()
    if (
      !open &&
      !active &&
      firstPage &&
      window.matchMedia('(min-width: 1024px)').matches
    ) {
      router.push(firstPage)
    }
  }

  return (
    <li className={clsx(section && 'side-nav-section')}>
      <div
        className={clsx(
          'side-nav-row',
          topLevel && 'side-nav-heading',
          active && 'is-active',
          (current || (active && !open)) && 'is-selected'
        )}
      >
        {href ? (
          <Link
            className="side-nav-label"
            href={href}
            aria-current={current ? 'page' : undefined}
            onClick={links ? () => setOpen(true) : undefined}
          >
            {label}
          </Link>
        ) : (
          <button
            type="button"
            className="side-nav-label"
            aria-expanded={open}
            onClick={toggleGroup}
          >
            {label}
            {!separateToggle && <Chevron />}
          </button>
        )}
        {links && separateToggle && (
          <button
            type="button"
            className="side-nav-toggle"
            aria-label={`${open ? 'Collapse' : 'Expand'} ${title}`}
            aria-expanded={open}
            onClick={toggle}
          >
            <Chevron />
          </button>
        )}
      </div>
      {links && open && (
        <ul className="side-nav-branch">
          {links.map((child) => (
            <NavigationItem
              key={child.title}
              item={child}
              branch={branch}
              pathname={pathname}
              sections={sections}
            />
          ))}
        </ul>
      )}
      {current && sections?.length > 0 && (
        <ul className="side-nav-branch side-nav-endpoints">
          {sections.map(({ id, title, tag }) => (
            <li key={id}>
              <Link
                className="side-nav-row side-nav-label"
                href={`${href}#${id}`}
              >
                <span>{title}</span>
                {tag && <Tag variant="small">{tag}</Tag>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

const introduction = { title: 'Introduction', href: '/' }
const apiIntroduction = { title: 'Introduction', href: '/api' }

export function SidebarNavigation({ className, groups, tableOfContents, api }) {
  const router = useRouter()
  const pathname = router.pathname
    .replace(/^\/ipa\//, '/api/')
    .replace(/^\/introduction$/, '/')
    .replace(/^\/api\/introduction$/, '/api')
  const items = [
    api ? apiIntroduction : introduction,
    ...groups.filter((item) => item.featured),
    ...groups.filter((item) => !item.featured),
  ]
  const branch = findBranch(items, pathname) ?? []
  const nav = useRef(null)

  useEffect(() => {
    // Scroll only the sidebar, leaving the document and its URL hash alone.
    const current = nav.current.querySelector('[aria-current="page"]')
    if (!current) return
    const viewport = nav.current.parentElement
    const { top, bottom } = viewport.getBoundingClientRect()
    const row = current.getBoundingClientRect()
    if (row.top < top || row.bottom > bottom) {
      viewport.scrollTop += row.top - top - viewport.clientHeight / 3
    }
  }, [pathname])

  return (
    <nav
      ref={nav}
      className={clsx('side-nav', className)}
      aria-label={api ? 'API reference' : 'Documentation'}
    >
      <MobileLinks api={api} />
      <ul>
        {items.map((item) => (
          <NavigationItem
            key={item.title}
            item={item}
            topLevel
            branch={branch}
            pathname={pathname}
            sections={pathname.startsWith('/api/resources/') && tableOfContents}
          />
        ))}
      </ul>
    </nav>
  )
}
