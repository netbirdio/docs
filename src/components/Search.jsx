import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { createAutocomplete } from '@algolia/autocomplete-core'
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from '@headlessui/react'
import algoliasearch from 'algoliasearch/lite'
import clsx from 'clsx'
import escapeRegExp from 'lodash/escapeRegExp'
import unescapeHtml from 'lodash/unescape'

import { docsNavigation } from '@/components/NavigationDocs'
import { apiNavigation } from '@/components/NavigationAPI'

const appId = process.env.NEXT_PUBLIC_DOCSEARCH_APP_ID
const apiKey = process.env.NEXT_PUBLIC_DOCSEARCH_API_KEY
const indexName = process.env.NEXT_PUBLIC_DOCSEARCH_INDEX_NAME
const searchIndex = [appId, apiKey, indexName].every(
  (value) => value && !value.startsWith('APP_NEXT_PUBLIC_')
)
  ? algoliasearch(appId, apiKey).initIndex(indexName)
  : null

// Disambiguate short sidebar labels when they appear together in results.
const quickLinks = new Map([
  ['/get-started', 'Getting started with Netbird'],
  ['/get-started/install', 'Install Netbird'],
  ['/manage/access-control', 'Access control and policies'],
  ['/selfhosted/selfhosted-quickstart', 'Self-hosting quickstart'],
  ['/api', 'REST API'],
])

function getPages() {
  const pages = new Map()
  function addPages(links, parents) {
    for (const { title, href, links: children } of links) {
      if (href?.startsWith('/') && !pages.has(href)) {
        const overview = title === 'Overview' && parents.length > 1
        pages.set(href, {
          href,
          title: quickLinks.get(href) || (overview ? parents.at(-1) : title),
          label: title,
          path: (overview ? parents.slice(0, -1) : parents).join(' › '),
        })
      }
      if (children) addPages(children, [...parents, title])
    }
  }
  addPages([{ title: 'Introduction', href: '/' }], ['Docs'])
  addPages(docsNavigation, [])
  addPages([{ title: 'REST API', href: '/api' }, ...apiNavigation], ['API'])
  return pages
}

function searchPages(pages, query) {
  const terms = query
    .toLowerCase()
    .split(/[\s/-]+/)
    .filter(Boolean)
  function score({ title, label, href }) {
    const name = `${title} ${label}`.toLowerCase()
    return (
      terms.filter((term) => name.includes(term)).length * 2 +
      Number(quickLinks.has(href))
    )
  }

  return [...pages.values()]
    .filter(({ title, label, path, href }) => {
      const page = `${title} ${label} ${path} ${href}`.toLowerCase()
      return terms.every((term) => page.includes(term))
    })
    .sort((a, b) => score(b) - score(a) || a.href.length - b.href.length)
    .slice(0, 8)
}

function fromAlgolia({ hierarchy, type, url, objectID }) {
  // Headings in the hosted index are HTML-escaped.
  const levels = Object.entries(hierarchy)
    .filter(([key, value]) => value && (type === 'content' || key <= type))
    .map(([, value]) => unescapeHtml(value))
  const { pathname, hash } = new URL(url, window.location.origin)
  return {
    objectID,
    title: levels.pop() || pathname,
    path: levels.join(' › '),
    href: pathname + hash,
  }
}

function useAutocomplete() {
  const id = useId()
  const router = useRouter()
  const [state, setState] = useState({})
  const [autocomplete] = useState(() => {
    const pages = getPages()
    return createAutocomplete({
      id,
      placeholder: 'Search docs and API…',
      defaultActiveItemId: 0,
      openOnFocus: true,
      shouldPanelOpen: () => true,
      onStateChange: ({ state }) => setState(state),
      navigator: {
        navigate: ({ itemUrl }) => router.push(itemUrl),
      },
      getSources: ({ query }) => [
        {
          sourceId: 'documentation',
          query: query.trim(),
          getItemUrl: ({ item }) => item.href,
          async getItems({ query }) {
            query = query.trim()
            if (!query)
              return Array.from(quickLinks.keys(), (href) =>
                pages.get(href)
              ).filter(Boolean)
            if (searchIndex) {
              try {
                const { hits } = await searchIndex.search(query, {
                  hitsPerPage: 8,
                })
                return hits.map(fromAlgolia)
              } catch {
                // Keep page navigation available when hosted search is offline.
              }
            }
            return searchPages(pages, query)
          },
        },
      ],
    })
  })
  return { autocomplete, state }
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <circle cx="8.5" cy="8.5" r="5.75" />
      <path d="m13 13 4.5 4.5" />
    </svg>
  )
}

function Highlight({ text, query }) {
  if (!query) return text
  const pattern = query.split(/\s+/).map(escapeRegExp).join('|')
  return text
    .split(new RegExp(`(${pattern})`, 'gi'))
    .map((part, index) => (index % 2 ? <mark key={index}>{part}</mark> : part))
}

function SearchDialog({ onClose }) {
  const { autocomplete, state } = useAutocomplete()
  const inputRef = useRef(null)
  const router = useRouter()
  const query = state.query?.trim()
  const collection = state.collections?.[0]
  // The list keeps its previous items until the new search finishes.
  const isStale = collection?.source.query !== query
  const inputProps = autocomplete.getInputProps({})
  const listProps = autocomplete.getListProps({ source: collection?.source })

  useEffect(() => {
    router.events.on('routeChangeStart', onClose)
    router.events.on('hashChangeStart', onClose)
    return () => {
      router.events.off('routeChangeStart', onClose)
      router.events.off('hashChangeStart', onClose)
    }
  }, [onClose, router.events])

  return (
    <Dialog
      open
      onClose={onClose}
      className="docs-search-dialog"
      initialFocus={inputRef}
    >
      <DialogBackdrop className="docs-search-backdrop" />
      <DialogPanel className="docs-search-panel">
        <DialogTitle className="sr-only">Search documentation</DialogTitle>
        <div className="docs-search-field">
          <SearchIcon />
          <label className="sr-only" {...autocomplete.getLabelProps({})}>
            Search docs and API
          </label>
          <input
            ref={inputRef}
            {...inputProps}
            role="combobox"
            aria-controls={listProps.id}
            aria-activedescendant={
              collection?.items.length
                ? inputProps['aria-activedescendant']
                : undefined
            }
            aria-expanded={!!collection?.items.length}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && isStale) return
              if (event.key === 'Escape') {
                event.preventDefault()
                onClose()
              } else if (event.key !== 'Tab') {
                inputProps.onKeyDown(event)
              }
            }}
          />
          <button aria-label="Close search" type="button" onClick={onClose}>
            <kbd>Esc</kbd>
          </button>
        </div>
        <div
          className="docs-search-results"
          {...autocomplete.getPanelProps({})}
        >
          <div className="docs-search-label" role="status">
            {state.status === 'stalled'
              ? 'Searching…'
              : query
              ? 'Search results'
              : 'Quick links'}
          </div>
          <ul key={query} {...listProps}>
            {collection?.items.map((item) => (
              <li
                key={item.objectID || item.href}
                {...autocomplete.getItemProps({
                  item,
                  source: collection.source,
                })}
              >
                <Link href={item.href} prefetch={false} tabIndex={-1}>
                  <span>
                    <span className="docs-search-title">
                      <Highlight text={item.title} query={query} />
                    </span>
                    <span className="docs-search-path">{item.path}</span>
                  </span>
                  <svg
                    viewBox="0 0 20 20"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M17 4v8H3m5-5-5 5 5 5" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
          {collection?.items.length === 0 && state.status === 'idle' && (
            <p role="status">
              No results for “{query}”. Try a different keyword.
            </p>
          )}
        </div>
        <div className="docs-search-help">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> Navigate
          </span>
          <span>
            <kbd>↵</kbd> Open
          </span>
          {searchIndex && (
            <span>
              Search by <AlgoliaLogo />
            </span>
          )}
        </div>
      </DialogPanel>
    </Dialog>
  )
}

// The shortcut depends on the client platform, which is unknown during SSR.
const subscribeToPlatform = () => () => {}
const getShortcut = () =>
  /Mac|iPhone|iPod|iPad/i.test(navigator.platform) ? '⌘ K' : 'Ctrl K'

export function Search({ className, mobile = false }) {
  const [open, setOpen] = useState(false)
  const shortcut = useSyncExternalStore(
    subscribeToPlatform,
    getShortcut,
    () => 'Ctrl K'
  )
  const buttonRef = useRef(null)

  useEffect(() => {
    function onKeyDown(event) {
      if (
        event.key.toLowerCase() === 'k' &&
        (event.metaKey || event.ctrlKey) &&
        buttonRef.current?.offsetWidth &&
        !buttonRef.current.closest('[inert]')
      ) {
        event.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
      <button
        type="button"
        className={clsx(
          mobile ? 'docs-search-mobile' : 'docs-search-trigger',
          className
        )}
        ref={buttonRef}
        aria-label="Search docs"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+k Meta+k"
        onClick={() => setOpen(true)}
      >
        <SearchIcon />
        {!mobile && (
          <>
            Search docs…<kbd>{shortcut}</kbd>
          </>
        )}
      </button>
      {open && <SearchDialog onClose={() => setOpen(false)} />}
    </>
  )
}

export function MobileSearch(props) {
  return <Search mobile {...props} />
}

function AlgoliaLogo(props) {
  return (
    <svg viewBox="0 0 71 16" role="img" aria-label="Algolia" {...props}>
      <path
        fillRule="evenodd"
        d="M34.98 8.81V.19a.189.189 0 0 0-.218-.186l-1.615.254a.19.19 0 0 0-.16.187l.006 8.741c0 .414 0 2.966 3.07 3.056a.19.19 0 0 0 .195-.19v-1.304a.187.187 0 0 0-.164-.187c-1.115-.128-1.115-1.522-1.115-1.75v-.002Z"
        clipRule="evenodd"
      />
      <path d="M61.605 3.352H59.98a.189.189 0 0 0-.189.189v8.514c0 .104.085.189.189.189h1.625a.189.189 0 0 0 .188-.19V3.542a.189.189 0 0 0-.188-.189Z" />
      <path
        fillRule="evenodd"
        d="M59.98 2.285h1.625a.189.189 0 0 0 .188-.189V.19a.189.189 0 0 0-.218-.187l-1.624.255a.189.189 0 0 0-.16.186v1.652c0 .104.085.189.189.189ZM57.172 8.81V.19a.189.189 0 0 0-.218-.186l-1.615.254a.19.19 0 0 0-.16.187l.006 8.741c0 .414 0 2.966 3.07 3.056a.19.19 0 0 0 .196-.19v-1.304a.187.187 0 0 0-.164-.187c-1.115-.128-1.115-1.522-1.115-1.75v-.002ZM52.946 4.568a3.628 3.628 0 0 0-1.304-.906 4.347 4.347 0 0 0-1.666-.315c-.601 0-1.157.101-1.662.315a3.822 3.822 0 0 0-1.304.906c-.367.39-.652.86-.856 1.408-.204.55-.296 1.196-.296 1.868 0 .671.103 1.18.306 1.734.204.554.484 1.027.846 1.42.361.39.795.691 1.3.91.504.218 1.283.33 1.676.335.392 0 1.177-.122 1.686-.335.51-.214.943-.52 1.305-.91.361-.393.641-.866.84-1.42.199-.555.295-1.063.295-1.734 0-.672-.107-1.318-.32-1.868a4.203 4.203 0 0 0-.846-1.408Zm-1.421 5.239c-.367.504-.882.758-1.539.758-.657 0-1.172-.25-1.539-.758-.367-.504-.55-1.088-.55-1.958 0-.86.178-1.573.545-2.076.367-.504.882-.752 1.538-.752.658 0 1.172.248 1.539.752.367.498.556 1.215.556 2.076 0 .87-.184 1.449-.55 1.958ZM29.35 3.352H27.77c-1.547 0-2.909.815-3.703 2.051a4.643 4.643 0 0 0-.736 2.519 4.611 4.611 0 0 0 1.949 3.783 2.574 2.574 0 0 0 1.542.428l.034-.002.084-.006.032-.004.088-.011.02-.003c1.052-.163 1.97-.986 2.268-2.01v1.85c0 .105.085.19.19.19h1.612a.189.189 0 0 0 .19-.19V3.541a.189.189 0 0 0-.19-.189H29.35Zm0 6.62c-.39.326-.896.448-1.435.484l-.016.002a1.68 1.68 0 0 1-.107.003c-1.352 0-2.468-1.149-2.468-2.54 0-.328.063-.64.173-.927.36-.932 1.241-1.591 2.274-1.591h1.578v4.57ZM69.009 3.352H67.43c-1.547 0-2.908.815-3.703 2.051a4.643 4.643 0 0 0-.736 2.519 4.611 4.611 0 0 0 1.949 3.783 2.575 2.575 0 0 0 1.542.428l.034-.002.084-.006.033-.004.087-.011.02-.003c1.053-.163 1.97-.986 2.269-2.01v1.85c0 .105.084.19.188.19h1.614a.189.189 0 0 0 .188-.19V3.541a.189.189 0 0 0-.188-.189h-1.802Zm0 6.62c-.39.326-.895.448-1.435.484l-.016.002a1.675 1.675 0 0 1-.107.003c-1.352 0-2.468-1.149-2.468-2.54 0-.328.063-.64.174-.927.359-.932 1.24-1.591 2.273-1.591h1.579v4.57ZM42.775 3.352h-1.578c-1.547 0-2.909.815-3.704 2.051a4.63 4.63 0 0 0-.735 2.519 4.6 4.6 0 0 0 1.65 3.555c.094.083.194.16.298.228a2.575 2.575 0 0 0 2.966-.08c.52-.37.924-.913 1.103-1.527v1.608h-.004v.354c0 .7-.182 1.225-.554 1.58-.372.354-.994.532-1.864.532-.356 0-.921-.02-1.491-.078a.19.19 0 0 0-.2.136l-.41 1.379a.19.19 0 0 0 .155.24c.688.1 1.36.15 1.748.15 1.565 0 2.725-.343 3.484-1.03.688-.621 1.061-1.564 1.127-2.832V3.54a.189.189 0 0 0-.19-.189h-1.801Zm0 2.051s.021 4.452 0 4.587c-.386.312-.867.435-1.391.47l-.016.001a1.751 1.751 0 0 1-.233 0c-1.293-.067-2.385-1.192-2.385-2.54 0-.327.063-.64.174-.927.359-.931 1.24-1.591 2.273-1.591h1.578Z"
        clipRule="evenodd"
      />
      <path d="M8.725.001C4.356.001.795 3.523.732 7.877c-.064 4.422 3.524 8.085 7.946 8.111a7.94 7.94 0 0 0 3.849-.96.187.187 0 0 0 .034-.305l-.748-.663a.528.528 0 0 0-.555-.094 6.461 6.461 0 0 1-2.614.513c-3.574-.043-6.46-3.016-6.404-6.59a6.493 6.493 0 0 1 6.485-6.38h6.485v11.527l-3.68-3.269a.271.271 0 0 0-.397.042 3.014 3.014 0 0 1-5.416-1.583 3.02 3.02 0 0 1 3.008-3.248 3.02 3.02 0 0 1 3.005 2.75.537.537 0 0 0 .176.356l.958.85a.187.187 0 0 0 .308-.106c.07-.37.094-.755.067-1.15a4.536 4.536 0 0 0-4.23-4.2A4.53 4.53 0 0 0 4.203 7.87c-.067 2.467 1.954 4.593 4.421 4.648a4.498 4.498 0 0 0 2.756-.863l4.808 4.262a.32.32 0 0 0 .531-.239V.304a.304.304 0 0 0-.303-.303h-7.69Z" />
    </svg>
  )
}
