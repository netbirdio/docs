import { useId, useState } from 'react'

export function Badge({ status, text, hoverText }) {
  const id = useId()
  const [isActive, setIsActive] = useState(false)
  // Hidden text still counts as part of the heading a badge sits in, which
  // search crawlers read, so the hover text is only added while it shows.
  const showHoverText = hoverText && isActive

  return (
    <span
      className="docs-badge"
      data-status={status}
      tabIndex={hoverText ? 0 : undefined}
      aria-describedby={showHoverText ? id : undefined}
      onMouseEnter={() => setIsActive(true)}
      onMouseLeave={() => setIsActive(false)}
      onFocus={() => setIsActive(true)}
      onBlur={() => setIsActive(false)}
    >
      {text}
      {showHoverText && (
        <span role="tooltip" id={id}>
          {hoverText}
        </span>
      )}
    </span>
  )
}
