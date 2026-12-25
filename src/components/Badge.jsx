import { useId, useState } from 'react'

export function Badge({ status, text, hoverText }) {
  const id = useId()
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  // Hidden text still counts as part of the heading a badge sits in, which
  // search crawlers read, so the hover text is only added while it shows.
  const showHoverText = hoverText && (isHovered || isFocused)

  return (
    <span
      className="docs-badge"
      data-status={status}
      tabIndex={hoverText ? 0 : undefined}
      aria-describedby={showHoverText ? id : undefined}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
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
