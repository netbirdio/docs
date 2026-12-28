import { useId, useState } from 'react'
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react'
import { DocIcon } from '@/components/DocIcon'
import styles from './DiagramFrame.module.css'

export function DiagramFrame({
  title,
  description,
  width,
  action,
  embeddedTitle = false,
  children,
}) {
  const [open, setOpen] = useState(false)
  const id = useId()

  return (
    <div className={`not-prose ${styles.frame}`}>
      <button
        type="button"
        className={styles.preview}
        aria-label={`Expand ${title}`}
        aria-describedby={description ? id : undefined}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {embeddedTitle ? (
          <span className={styles.expandIcon}>
            <DocIcon name="external" size={18} />
          </span>
        ) : (
          <span className={styles.bar}>
            <span>{title}</span>
            <span className={`mono-label ${styles.action}`}>
              Expand <DocIcon name="external" size={15} />
            </span>
          </span>
        )}
        <span className={styles.canvas}>{children(false)}</span>
      </button>
      {action && <div className={styles.extra}>{action}</div>}
      {description && (
        <span className="sr-only" id={id}>
          {description}
        </span>
      )}
      {open && (
        <Dialog open onClose={setOpen} className="image-zoom-overlay">
          <DialogPanel className={styles.panel}>
            <div className={styles.bar}>
              <DialogTitle>{title}</DialogTitle>
              {action}
              <button
                type="button"
                className="icon-button"
                aria-label="Close diagram"
                onClick={() => setOpen(false)}
              >
                <DocIcon name="close" size={22} />
              </button>
            </div>
            <div
              className={styles.canvas}
              tabIndex={0}
              role="region"
              aria-label={`Expanded ${title}`}
            >
              <div style={{ minWidth: width }}>{children(true)}</div>
            </div>
          </DialogPanel>
        </Dialog>
      )}
    </div>
  )
}
