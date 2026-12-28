import { useCallback, useEffect, useRef } from 'react'

const MAX_SCALE = 6
const STEP = 1.5
const clamp = (value) => Math.min(MAX_SCALE, Math.max(1, value))

// Zoom and pan for the expanded screenshot and diagram viewers. Pages are
// zoomable, but Headless UI's iOS scroll lock cancels touch moves inside a
// dialog unless something there scrolls, so a pinch did nothing. The stage is
// a scroll container: pinch, double tap and the +, - and 0 keys resize a box
// inside it, and one finger pans by scrolling it natively.
// At 100% nothing is styled, so the fitted layout stays as it was.
// onMouseClick runs for mouse and pen clicks only, so taps can zoom and pan.
export function ZoomPan({ className, label, onMouseClick, children }) {
  const stage = useRef(null)
  const sizer = useRef(null)
  const content = useRef(null)
  const scale = useRef(1)
  const base = useRef(null)
  const pointer = useRef('')

  const apply = useCallback((next, clientX, clientY) => {
    const el = stage.current
    if (!el) return
    next = clamp(next)
    const previous = scale.current
    if (next === previous) return
    if (previous === 1) {
      // Code-drawn diagrams keep a minimum width and overflow the content box.
      const box = content.current
      base.current = {
        width: Math.max(box.offsetWidth, box.scrollWidth),
        height: Math.max(box.offsetHeight, box.scrollHeight),
      }
    }
    const rect = el.getBoundingClientRect()
    clientX ??= rect.left + rect.width / 2
    clientY ??= rect.top + rect.height / 2
    // The content point under the focus, in unscaled pixels, stays under it.
    const pointX = (el.scrollLeft + clientX - rect.left) / previous
    const pointY = (el.scrollTop + clientY - rect.top) / previous
    scale.current = next
    const { width, height } = base.current
    Object.assign(sizer.current.style,
      next === 1
        ? { width: '', height: '', overflow: '' }
        : { width: `${width * next}px`, height: `${height * next}px`, overflow: 'hidden' }
    )
    Object.assign(content.current.style,
      next === 1
        ? { width: '', transform: '', transformOrigin: '' }
        : { width: `${width}px`, transform: `scale(${next})`, transformOrigin: '0 0' }
    )
    // A centered stage moves as it grows, so measure it again.
    const moved = el.getBoundingClientRect()
    el.scrollLeft = pointX * next - (clientX - moved.left)
    el.scrollTop = pointY * next - (clientY - moved.top)
  }, [])

  useEffect(() => {
    const el = stage.current
    let pinch = null
    let lastTap = 0
    const distance = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
    const middle = (a, b) => [(a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2]

    function start(event) {
      if (event.touches.length !== 2) return
      const [a, b] = event.touches
      pinch = { distance: distance(a, b), scale: scale.current }
    }
    function move(event) {
      if (!pinch || event.touches.length !== 2) return
      event.preventDefault()
      const [a, b] = event.touches
      apply(pinch.scale * (distance(a, b) / pinch.distance), ...middle(a, b))
    }
    function end(event) {
      if (event.touches.length < 2) pinch = null
      if (event.touches.length || event.changedTouches.length !== 1) return
      // Double tap toggles between fitted and zoomed in at the tapped point.
      const now = event.timeStamp
      if (now - lastTap < 300) {
        event.preventDefault()
        const { clientX, clientY } = event.changedTouches[0]
        apply(scale.current > 1 ? 1 : 2.5, clientX, clientY)
        lastTap = 0
      } else lastTap = now
    }
    // Safari's own pinch gesture would zoom the page instead.
    const block = (event) => event.preventDefault()
    function reset() {
      if (scale.current !== 1) apply(1)
    }

    el.addEventListener('touchstart', start, { passive: true })
    el.addEventListener('touchmove', move, { passive: false })
    el.addEventListener('touchend', end, { passive: false })
    el.addEventListener('gesturestart', block)
    window.addEventListener('resize', reset)
    return () => {
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchmove', move)
      el.removeEventListener('touchend', end)
      el.removeEventListener('gesturestart', block)
      window.removeEventListener('resize', reset)
    }
  }, [apply])

  function onKeyDown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const zoom = scale.current
    const next = { '+': zoom * STEP, '=': zoom * STEP, '-': zoom / STEP, 0: 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    apply(next)
  }

  return (
    <div
      ref={stage}
      className={className}
      tabIndex={0}
      role="region"
      aria-label={label}
      onKeyDown={onKeyDown}
      onPointerDown={(event) => (pointer.current = event.pointerType)}
      onClick={(event) => pointer.current !== 'touch' && onMouseClick?.(event)}
    >
      <div ref={sizer}>
        <div ref={content}>{children}</div>
      </div>
    </div>
  )
}
