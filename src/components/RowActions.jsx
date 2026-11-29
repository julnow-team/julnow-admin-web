import { useEffect, useRef, useState } from 'react'
import { MoreVertical } from 'lucide-react'
import { useClickOutside } from '../lib/useClickOutside'
import { useI18n } from '../lib/i18n'
import IconButton from './IconButton'
import Menu from './Menu'
import MenuItem from './MenuItem'

// The "⋮" button at the end of a table row. items: [{ label, onClick }].
// The menu is fixed, so a table that scrolls sideways does not cut it off.
export default function RowActions({ items, label }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const buttonRef = useRef(null)
  const menuRef = useRef(null)
  const name = label ?? t('table.rowActions')

  useClickOutside(rootRef, () => setOpen(false), open)

  // Move focus to the first item when the menu opens
  useEffect(() => {
    if (open) menuRef.current?.querySelector('[role=menuitem]')?.focus()
  }, [open])

  function openMenu() {
    setOpen(true)
  }

  function closeMenu() {
    setOpen(false)
    buttonRef.current?.focus()
  }

  function choose(item) {
    closeMenu()
    item.onClick()
  }

  function handleButtonKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      openMenu()
    }
  }

  function handleMenuKeyDown(event) {
    const rows = [...menuRef.current.querySelectorAll('[role=menuitem]')]
    const index = rows.indexOf(document.activeElement)

    switch (event.key) {
      case 'ArrowDown':
        rows[(index + 1) % rows.length].focus()
        break
      case 'ArrowUp':
        rows[(index - 1 + rows.length) % rows.length].focus()
        break
      case 'Home':
        rows[0].focus()
        break
      case 'End':
        rows[rows.length - 1].focus()
        break
      case 'Escape':
        closeMenu()
        break
      case 'Tab':
        setOpen(false)
        return
      default:
        return
    }
    event.preventDefault()
  }

  return (
    <div ref={rootRef} className="relative inline-flex">
      <IconButton
        ref={buttonRef}
        icon={MoreVertical}
        iconSize={20}
        label={name}
        aria-haspopup="menu"
        aria-expanded={open}
        className={open ? 'bg-hover' : ''}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleButtonKeyDown}
      />

      {open && (
        <Menu ref={menuRef} anchorRef={buttonRef} role="menu" aria-label={name} onKeyDown={handleMenuKeyDown}>
          {items.map((item) => (
            <MenuItem key={item.label} as="button" type="button" role="menuitem" onClick={() => choose(item)}>
              {item.label}
            </MenuItem>
          ))}
        </Menu>
      )}
    </div>
  )
}
