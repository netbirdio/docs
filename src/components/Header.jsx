import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faGithub } from '@fortawesome/free-brands-svg-icons'
import { Button } from '@/components/Button'
import { DocIcon } from '@/components/DocIcon'
import { Logo } from '@/components/Logo'
import { MobileNavigation } from '@/components/MobileNavigation'
import { ModeToggle } from '@/components/ModeToggle'
import { MobileSearch, Search } from '@/components/Search'

export function Header({ api, tableOfContents }) {
  return (
    <header className="site-header">
      <div className="site-frame header-inner">
        <MobileNavigation api={api} tableOfContents={tableOfContents} />
        <div className="brand-lockup">
          <Link href="https://netbird.io/" aria-label="Netbird home">
            <Logo />
          </Link>
          <Link className="brand-section mono-label" href="/">
            Docs
          </Link>
        </div>
        <Search />
        <nav aria-label="Main" className="header-links mono-label">
          <Link href={api ? '/' : '/api'}>
            {api ? 'Documentation' : 'API reference'}
          </Link>
          <Link href="https://netbird.io/knowledge-hub/">
            Learn <DocIcon name="external" size={13} />
          </Link>
          <Link href="/help/community-support">Support</Link>
        </nav>
        <div className="header-controls">
          <a
            href="https://github.com/netbirdio/netbird"
            className="icon-button header-github"
            aria-label="Netbird on GitHub"
          >
            <FontAwesomeIcon icon={faGithub} />
          </a>
          <MobileSearch />
          <ModeToggle />
          <Button
            href="https://app.netbird.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="header-action"
            variant="secondary"
          >
            Dashboard <DocIcon name="external" size={15} />
          </Button>
        </div>
      </div>
    </header>
  )
}
