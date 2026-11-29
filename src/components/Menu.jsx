import { useLayoutEffect, useRef } from 'react'

const GAP = 6
const EDGE = 8
const MIN_WIDTH = 160

// Popover list for a button. Pass the button in anchorRef and put MenuItem components inside.
// It is fixed, so a table or a drawer cannot cut it off, and it finds its own place:
// under the button, or above it when there is no room below. It lines up with the left edge
// of the button, or the right edge when there is no room on the right.
export default function Menu({ anchorRef, ref, className = '', children, ...rest }) {
  const menuRef = useRef(null)

  function setRefs(node) {
    menuRef.current = node
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }

  useLayoutEffect(() => {
    function place() {
      const menu = menuRef.current
      const anchor = anchorRef.current
      if (!menu || !anchor) return

      const rect = anchor.getBoundingClientRect()
      const viewWidth = document.documentElement.clientWidth
      const viewHeight = document.documentElement.clientHeight
      const scrollTop = menu.scrollTop

      // Measure the menu at its natural size first
      menu.style.minWidth = `${Math.max(rect.width, MIN_WIDTH)}px`
      menu.style.maxWidth = `${viewWidth - EDGE * 2}px`
      menu.style.maxHeight = ''
      const width = menu.offsetWidth
      const height = menu.offsetHeight

      let left = rect.left
      if (left + width > viewWidth - EDGE) left = rect.right - width
      left = Math.max(EDGE, Math.min(left, viewWidth - EDGE - width))

      const below = viewHeight - rect.bottom - GAP - EDGE
      const above = rect.top - GAP - EDGE
      const goUp = height > below && above > below
      const room = goUp ? above : below

      menu.style.left = `${left}px`
      menu.style.maxHeight = `${room}px`
      if (goUp) {
        menu.style.top = ''
        menu.style.bottom = `${viewHeight - rect.top + GAP}px`
      } else {
        menu.style.bottom = ''
        menu.style.top = `${rect.bottom + GAP}px`
      }
      menu.scrollTop = scrollTop
    }

    // The page can scroll or resize while the menu is open, so place it again
    function handleScroll(event) {
      if (!menuRef.current?.contains(event.target)) place()
    }

    place()
    window.addEventListener('scroll', handleScroll, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', handleScroll, true)
      window.removeEventListener('resize', place)
    }
  }, [anchorRef, children])

  return (
    <div
      ref={setRefs}
      className={`fixed z-20 flex w-max flex-col gap-0.5 overflow-y-auto rounded-lg border border-line bg-surface p-1.5 shadow-popover ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}
