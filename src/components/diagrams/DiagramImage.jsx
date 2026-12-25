import Image from 'next/image'
import { DiagramFrame } from './DiagramFrame'

const directory = '/docs-static/img/diagrams/'

// The exports already contain their own titles. Keep the original pixels
// and aspect ratios in both the article and the scrollable viewer.
export function DiagramImage({ file, title, description }) {
  return (
    <DiagramFrame
      title={title}
      description={description}
      width={1024}
      embeddedTitle
    >
      {() => (
        <Image
          src={directory + file}
          alt={description}
          width={7680}
          height={4320}
          className="block h-auto w-full"
          unoptimized
        />
      )}
    </DiagramFrame>
  )
}
