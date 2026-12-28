import { useEffect, useState } from 'react'
import { Dialog, DialogPanel } from '@headlessui/react'
import { useRouter } from 'next/router'
import Image from 'next/image'
import { DocIcon } from '@/components/DocIcon'
import { ZoomPan } from '@/components/ZoomPan'

const ZOOM_SCALE = 0.8

// Markdown screenshots and custom MDX <img> elements share the same viewer.
export function ImageZoom() {
  const { pathname } = useRouter()
  const [image, setImage] = useState(null)

  useEffect(() => {
    const screenshots = document.querySelectorAll(
      'article img[src^="/docs-static/img/"]:not(a *, button *, .imagewrapper-small)'
    )

    function open(event) {
      if (
        event.type === 'keydown' &&
        event.key !== 'Enter' &&
        event.key !== ' '
      )
        return
      event.preventDefault()
      const { currentSrc, alt, naturalWidth, naturalHeight } =
        event.currentTarget
      // Show the image at 80% of its natural size, matching the CSS caps
      if (naturalWidth)
        setImage({
          src: currentSrc,
          alt,
          width: Math.round(naturalWidth * ZOOM_SCALE),
          height: Math.round(naturalHeight * ZOOM_SCALE),
        })
    }

    for (const img of screenshots) {
      img.tabIndex = 0
      img.setAttribute('role', 'button')
      img.setAttribute(
        'aria-label',
        img.alt ? `Enlarge ${img.alt}` : 'Enlarge image'
      )
      img.addEventListener('click', open)
      img.addEventListener('keydown', open)
    }
    return () => {
      for (const img of screenshots) {
        img.removeEventListener('click', open)
        img.removeEventListener('keydown', open)
      }
    }
  }, [pathname])

  if (!image) return null
  const close = () => setImage(null)
  return (
    <Dialog
      open
      onClose={close}
      className="image-zoom-overlay"
      aria-label="Enlarged image"
    >
      <DialogPanel>
        <button
          type="button"
          className="image-zoom-close"
          onClick={close}
          aria-label="Close zoomed image"
        >
          <DocIcon name="close" size={24} />
        </button>
        {/* A mouse click on the image still closes it. Touch zooms and pans. */}
        <ZoomPan
          className="image-zoom-stage"
          label={image.alt ? `Zoomable ${image.alt}` : 'Zoomable image'}
          onMouseClick={close}
        >
          <Image
            {...image}
            alt={image.alt}
            unoptimized
            className="image-zoom-content"
          />
        </ZoomPan>
      </DialogPanel>
    </Dialog>
  )
}
