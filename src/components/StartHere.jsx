import Link from 'next/link'
import { DocIcon } from '@/components/DocIcon'

// Views of a peer, a self-hosted server, and a mesh network.
function Laptop() {
  return (
    <>
      <path
        d="M5 61h47m63 0h35M82 10v12"
        strokeDasharray="3 4"
        className="draw-guide"
      />
      <path d="M46 23 87 5l3 1v34L49 59l-3-1Z" className="draw-surface" />
      <path d="m46 23 3 1v35m0-35L90 6" />
      <path
        d="m49 59 26 12 41-19-26-12Zm0 0-3-1v4l29 13 41-19v-4M75 71v4"
        className="draw-surface"
      />
      <path d="m53 26 33-15v26L53 53Z" className="draw-screen" />
      <path d="m60 31 5 2-5 7m8-4 7-3" />
      <path d="M62 57l29-13m-24 15 29-13M72 61l29-13" className="draw-guide" />
    </>
  )
}

function Servers() {
  return (
    <>
      <path
        d="M4 62h38l27-12m83 17h-34l-20-9M22 22h28m59 10h30"
        strokeDasharray="3 4"
        className="draw-guide"
      />
      {[32, 16, 0].map((y) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <path
            d="m46 20 33-15 33 15v11L79 46 46 31Z"
            className="draw-surface"
          />
          <path d="m46 20 33 15 33-15M79 35v11" />
          <path d="m51 28 3 1.4m3 1.3 3 1.4m25 6 22-10" />
          <path d="m46 20 33 15 33-15L79 5Z" className="draw-shade" />
        </g>
      ))}
    </>
  )
}

function Network() {
  const nodes = [
    [74, 14],
    [32, 34],
    [66, 63],
    [118, 54],
    [124, 18],
  ]
  return (
    <>
      <path
        d="M32 34 74 14 124 18 118 54 66 63ZM74 14l-8 49m8-49 44 40M32 34l86 20M66 63l58-45"
        strokeDasharray="3 3"
        className="draw-guide"
      />
      {nodes.map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="m-10 0 10-5 10 5v9L0 14l-10-5Z" className="draw-surface" />
          <path d="M-10 0 0 5 10 0M0 5v9" />
          <path d="M-10 0 0-5 10 0 0 5Z" className="draw-shade" />
        </g>
      ))}
    </>
  )
}

const entries = [
  {
    href: '/get-started/install',
    title: 'Install Netbird',
    text: 'Set up the client on your laptop, phone, or server.',
    Art: Laptop,
  },
  {
    href: '/selfhosted/selfhosted-quickstart',
    title: 'Self-host Netbird',
    text: 'Run the management server on your own infrastructure.',
    Art: Servers,
  },
  {
    href: '/about-netbird/how-netbird-works',
    title: 'How Netbird works',
    text: 'See how peers discover each other and connect over WireGuard.',
    Art: Network,
  },
]

export function StartHere() {
  return (
    <section className="home-section">
      <h2>Start here</h2>
      <div className="start-grid">
        {entries.map(({ href, title, text, Art }) => (
          <Link href={href} className="start-card" key={href}>
            <div className="start-art">
              <svg
                width="160"
                height="84"
                viewBox="0 0 160 84"
                stroke="currentColor"
                fill="none"
                strokeWidth="1.25"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <Art />
              </svg>
            </div>
            <div className="start-title">
              <h3>{title}</h3>
              <DocIcon name="arrow" size={20} />
            </div>
            <p>{text}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
