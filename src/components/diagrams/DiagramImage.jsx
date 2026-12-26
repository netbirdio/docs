import Image from 'next/image'
import { DiagramFrame } from './DiagramFrame'

const directory = '/docs-static/img/diagrams/'

// Only the expanded viewer needs the full-resolution export.
// Exports are 7680x4320 unless the caller passes the file's own size.
export function DiagramImage({
  file,
  title,
  description,
  width = 7680,
  height = 4320,
}) {
  return (
    <DiagramFrame
      title={title}
      description={description}
      width={1024}
      embeddedTitle
    >
      {(expanded) => (
        <Image
          src={directory + file}
          alt={description}
          width={width}
          height={height}
          className="block h-auto w-full"
          sizes="auto, (max-width: 900px) 100vw, 820px"
          unoptimized={expanded}
        />
      )}
    </DiagramFrame>
  )
}
