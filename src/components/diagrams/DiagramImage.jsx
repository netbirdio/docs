import Image from 'next/image'
import { DiagramFrame } from './DiagramFrame'

const directory = '/docs-static/img/diagrams/'

// Only the expanded viewer needs the full-resolution export.
export function DiagramImage({ file, title, description }) {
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
          width={7680}
          height={4320}
          className="block h-auto w-full"
          sizes="auto, (max-width: 900px) 100vw, 820px"
          unoptimized={expanded}
        />
      )}
    </DiagramFrame>
  )
}
