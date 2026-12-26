import Image from 'next/image'
import { DiagramFrame } from './DiagramFrame'
import styles from './DiagramFrame.module.css'

const directory = '/docs-static/img/diagrams/'

// Only the expanded viewer needs the full-resolution export.
// Exports are 7680x4320 unless the caller passes the file's own size.
// `file` is the dark-theme export. Pass `lightFile` for a light-theme export
// of the same size: both render, and CSS shows the one that matches the site
// theme, so there is no flash before hydration. Browsers skip fetching the
// hidden lazy image.
export function DiagramImage({
  file,
  lightFile,
  title,
  description,
  width = 7680,
  height = 4320,
}) {
  const variants = lightFile
    ? [
        [file, styles.darkOnly],
        [lightFile, styles.lightOnly],
      ]
    : [[file, '']]

  return (
    <DiagramFrame
      title={title}
      description={description}
      embeddedTitle
    >
      {(expanded) =>
        variants.map(([src, theme]) => (
          <Image
            key={src}
            src={directory + src}
            alt={description}
            width={width}
            height={height}
            className={`${expanded ? styles.fit : 'block h-auto w-full'} ${theme}`}
            sizes="auto, (max-width: 900px) 100vw, 820px"
            unoptimized={expanded}
          />
        ))
      }
    </DiagramFrame>
  )
}
