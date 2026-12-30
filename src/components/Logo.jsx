import Image from 'next/image'

export function Logo() {
  return (
    <span className="site-logo">
      <Image
        width={128}
        height={32}
        src="/docs-static/brand/netbird-logo-on-dark.svg"
        alt="Netbird"
        className="hidden dark:block"
        priority
      />
      <Image
        width={128}
        height={32}
        src="/docs-static/brand/netbird-logo-on-light.svg"
        alt="Netbird"
        className="dark:hidden"
        priority
      />
    </span>
  )
}
