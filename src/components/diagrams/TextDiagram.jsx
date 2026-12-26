import { DiagramFrame } from './DiagramFrame'
import styles from './TextDiagram.module.css'

export function TextDiagram({ title, code, children }) {
  const columns = Math.max(...code.split('\n').map((line) => line.length))

  // Only style connectors in explicitly annotated diagrams. The Latin font
  // subset lacks these symbols, so reserve one monospace cell per glyph.
  const text = code.split(/([─-╿←→◀▶◄►▼]+)/u).map((part, index) =>
    index % 2 ? (
      <span
        key={index}
        className={styles.connector}
        style={{ width: `${part.length}ch` }}
      >
        {part}
      </span>
    ) : (
      part
    )
  )

  return (
    <DiagramFrame
      title={title}
      action={<span className={styles.copy}>{children}</span>}
    >
      {(expanded) => (
        <span className={expanded ? undefined : styles.preview}>
          <code className={styles.text} style={{ '--columns': columns }}>
            {text}
          </code>
        </span>
      )}
    </DiagramFrame>
  )
}
