import { useEffect } from 'react'
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from '@headlessui/react'
import { create } from 'zustand'

import { DocIcon } from '@/components/DocIcon'
import { NavigationAPI } from '@/components/NavigationAPI'
import { NavigationDocs } from '@/components/NavigationDocs'

export const useMobileNavigationStore = create((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}))

export function MobileNavigation({ api, tableOfContents }) {
  const { isOpen, open, close } = useMobileNavigationStore()

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)')
    desktop.addEventListener('change', close)
    return () => desktop.removeEventListener('change', close)
  }, [close])

  return (
    <>
      <button
        type="button"
        className="icon-button menu-toggle"
        aria-label="Open navigation"
        aria-expanded={isOpen}
        onClick={open}
      >
        <DocIcon name="menu" size={21} />
      </button>
      <Dialog open={isOpen} onClose={close} className="mobile-menu">
        <DialogBackdrop className="dialog-shade" />
        <DialogPanel className="menu-panel">
          <div className="menu-heading">
            <DialogTitle>{api ? 'API reference' : 'Documentation'}</DialogTitle>
            <button
              type="button"
              className="icon-button"
              aria-label="Close navigation"
              onClick={close}
            >
              <DocIcon name="close" size={22} />
            </button>
          </div>
          <div className="menu-scroll">
            {api ? (
              <NavigationAPI tableOfContents={tableOfContents} />
            ) : (
              <NavigationDocs />
            )}
          </div>
        </DialogPanel>
      </Dialog>
    </>
  )
}
