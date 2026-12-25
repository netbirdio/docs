import { useState } from 'react'
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from '@headlessui/react'
import { DocIcon } from '@/components/DocIcon'
import { YouTube } from '@/components/YouTube'

export function OverviewVideo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className="overview-trigger mono-label"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <DocIcon name="play" size={17} /> Watch overview
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        className="overview-dialog"
      >
        <DialogBackdrop className="dialog-shade" />
        <DialogPanel className="overview-panel">
          <div className="overview-heading">
            <DialogTitle>Introduction to Netbird</DialogTitle>
            <button
              type="button"
              className="icon-button"
              aria-label="Close video"
              onClick={() => setOpen(false)}
            >
              <DocIcon name="close" size={22} />
            </button>
          </div>
          <YouTube
            autoPlay
            videoId="CFa7SY4Up9k"
            title="Introduction to Netbird"
          />
        </DialogPanel>
      </Dialog>
    </>
  )
}
