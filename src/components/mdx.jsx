import Link from 'next/link'
import clsx from 'clsx'

import { Heading } from '@/components/Heading'
import { YouTube } from '@/components/YouTube'

export const a = Link
export { Button } from '@/components/Button'
export { CodeGroup, Code as code, Pre as pre } from '@/components/Code'
export { Badge } from '@/components/Badge'
export { YouTube }
export { Video } from '@/components/Video'

export const table = function Table(props) {
  return (
    <div
      className="my-8 overflow-x-auto [&>table]:my-0"
      role="region"
      aria-label="Scrollable table"
      tabIndex={0}
    >
      <table {...props} />
    </div>
  )
}

export const h2 = function H2(props) {
  return <Heading level={2} {...props} />
}

export const h3 = function H3(props) {
  return <Heading level={3} {...props} />
}

export const h4 = function H4(props) {
  return <Heading level={4} {...props} />
}

export const h5 = function H5(props) {
  return <Heading level={5} {...props} />
}

const calloutIcons = {
  Note: (
    <>
      <circle cx="10" cy="10" r="8" />
      <path d="M10 9v5m0-9v2" />
    </>
  ),
  Warning: <path d="M10 2 1 18h18L10 2Zm0 5v5m0 1.5V15" />,
  Success: (
    <>
      <circle cx="10" cy="10" r="8" />
      <path d="m6 10 3 3 5-6" />
    </>
  ),
}

function Callout({ type, children }) {
  return (
    <div role="note" className="docs-callout" data-type={type}>
      <div className="callout-title">
        <svg
          width="18"
          height="18"
          viewBox="0 0 20 20"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
          aria-hidden="true"
        >
          {calloutIcons[type]}
        </svg>
        {type}
      </div>
      <div className="[&>:first-child]:mt-0 [&>:last-child]:mb-0">
        {children}
      </div>
    </div>
  )
}

export function Note({ children }) {
  return <Callout type="Note">{children}</Callout>
}

export function Warning({ children }) {
  return <Callout type="Warning">{children}</Callout>
}

export function Success({ children }) {
  return <Callout type="Success">{children}</Callout>
}

export function Row({ children }) {
  return <div className="api-row">{children}</div>
}

export function Col({ children, sticky = false }) {
  return (
    <div className={clsx('api-column', sticky && 'api-column-sticky')}>
      {children}
    </div>
  )
}

export function Properties({ children }) {
  return (
    <ul role="list" className="api-properties">
      {children}
    </ul>
  )
}

export function Property({
  name,
  type,
  required,
  min,
  max,
  minLen,
  maxLen,
  enumList,
  children,
}) {
  const lengthUnit = type === 'string' ? 'characters' : 'objects'
  const constraints = [
    min != null && `≥ ${min}`,
    max != null && `≤ ${max}`,
    minLen != null && `≥ ${minLen} ${lengthUnit}`,
    maxLen != null && `≤ ${maxLen} ${lengthUnit}`,
    ...(enumList ?? []),
  ].filter(Boolean)

  return (
    <li>
      <dl>
        <dt className="sr-only">Name</dt>
        <dd>
          <code>{name}</code>
        </dd>
        {type && (
          <>
            <dt className="sr-only">Type</dt>
            <dd className="property-type">{type}</dd>
          </>
        )}
        {required != null && (
          <>
            <dt className="sr-only">Required</dt>
            <dd className="property-status" data-required={required}>
              {required ? 'required' : 'optional'}
            </dd>
          </>
        )}
        {constraints.length > 0 && (
          <>
            <dt className="sr-only">Possible values</dt>
            <dd className="property-values">
              {constraints.map((value) => (
                <code key={value}>{value}</code>
              ))}
            </dd>
          </>
        )}
        <dt className="sr-only">Description</dt>
        <dd className="w-full [&>:first-child]:mt-0 [&>:last-child]:mb-0">
          {children}
        </dd>
      </dl>
    </li>
  )
}
