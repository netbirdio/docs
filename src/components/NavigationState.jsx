import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import clsx from 'clsx'

import { Tag } from '@/components/Tag'

const icons = {
  Introduction:
    'M10 5C7.8 3.6 5.4 3.4 2 4v12c3.4-.6 5.8-.4 8 1 2.2-1.4 4.6-1.6 8-1V4c-3.4-.6-5.8-.4-8 1Zm0 0v12',
  'Agent Network':
    'M8 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM2 15a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm12 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM9 6l-4 7m6-7 4 7m-9 2h8',
  'GET STARTED': 'M11 2 3 11h6l-1 7 9-10h-7l1-6Z',
  ABOUT: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM10 9v5m0-8v.25',
  'MANAGE NETBIRD': 'M2 5h3m4 0h9M2 15h9m4 0h3M5 3h4v4H5zM11 13h4v4h-4z',
  'SELF-HOST NETBIRD': 'M2 3h16v5H2ZM2 12h16v5H2ZM5 5.5h1m-1 9h1',
  CLIENT: 'M2 3h16v11H2zM10 14v3m-4 0h8',
  'USE CASES': 'M3 3h5v5H3zM12 3h5v5h-5zM3 12h5v5H3zM12 12h5v5h-5z',
  CONCEPTS: 'M7 14c0-2-3-3-3-6a6 6 0 0 1 12 0c0 3-3 4-3 6H7Zm1 3h4',
  'GET MORE HELP':
    'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM13 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM4.5 4.5 8 8m4 4 3.5 3.5M4.5 15.5 8 12m4-4 3.5-3.5',
  Guides: 'M4 2h9l3 3v13H4ZM7 8h6m-6 4h4',
  Resources: 'M6 5l-4 5 4 5m8-10 4 5-4 5M12 3 8 17',
  'Cloud Resources':
    'M6 15a4 4 0 0 1-1-7.9A5.5 5.5 0 0 1 15.7 9a3 3 0 0 1-.7 6Z',
}

function Icon({ path, className }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 20 20"
      width="17"
      height="17"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <path d={path} />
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
  const chevron = <Icon className="side-nav-chevron" path="m8 5 5 5-5 5" />
  const label = (
    <>
      {topLevel && <Icon className="side-nav-icon" path={icons[title]} />}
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
            {!separateToggle && chevron}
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
            {chevron}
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
