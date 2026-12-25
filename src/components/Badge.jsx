import { useId } from 'react'

export function Badge({ status, text, hoverText }) {
  const id = useId()
  return (
    <span
      className="docs-badge"
      data-status={status}
      tabIndex={hoverText ? 0 : undefined}
      aria-describedby={hoverText ? id : undefined}
    >
      {text}
      {hoverText && (
        <span role="tooltip" id={id}>
          {hoverText}
        </span>
      )}
    </span>
  )
}
