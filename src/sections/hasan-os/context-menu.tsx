'use client'

import { KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

export type ContextMenuItem = { label: string; onSelect: () => void; isDisabled?: boolean } | 'separator'

export interface IContextMenu {
  x: number
  y: number
  items: ContextMenuItem[]
}

const EDGE_GAP = 6

export default function ContextMenu(props: IContextMenu & { onClose: () => void }) {
  const { onClose } = props
  const menuRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState({ left: props.x, top: props.y })

  // Like a native menu, flip back inside the screen when opened near the right or bottom edge.
  useLayoutEffect(() => {
    const menu = menuRef.current
    if (!menu) return
    const { width, height } = menu.getBoundingClientRect()
    setPosition({
      left: Math.max(EDGE_GAP, Math.min(props.x, window.innerWidth - width - EDGE_GAP)),
      top: Math.max(EDGE_GAP, Math.min(props.y, window.innerHeight - height - EDGE_GAP)),
    })
    menu.focus()
  }, [props.x, props.y])

  useEffect(() => {
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) onClose()
    }
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('pointerdown', closeOnOutsidePointer, true)
    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('wheel', onClose, { capture: true, passive: true })
    window.addEventListener('blur', onClose)
    window.addEventListener('resize', onClose)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer, true)
      document.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('wheel', onClose, true)
      window.removeEventListener('blur', onClose)
      window.removeEventListener('resize', onClose)
    }
  }, [onClose])

  const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const items = [...(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? [])]
    if (!items.length) return
    const current = items.indexOf(document.activeElement as HTMLButtonElement)
    const step = event.key === 'ArrowDown' ? 1 : -1
    const next = current === -1 ? (step === 1 ? 0 : items.length - 1) : (current + step + items.length) % items.length
    items[next].focus()
  }

  return (
    <div
      ref={menuRef}
      role="menu"
      tabIndex={-1}
      onKeyDown={moveFocus}
      onContextMenu={(event) => event.preventDefault()}
      style={position}
      className="fixed z-[10000] min-w-[230px] rounded-lg border border-white/10 bg-os-bar/90 p-1 text-[13px] text-os-fg shadow-[0_14px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl outline-none"
    >
      {props.items.map((item, index) =>
        item === 'separator' ? (
          <div key={`separator-${index}`} role="separator" className="mx-2 my-1 h-px bg-white/10" />
        ) : (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            tabIndex={-1}
            disabled={item.isDisabled}
            onClick={() => {
              onClose()
              item.onSelect()
            }}
            className={cn(
              'block w-full rounded-[5px] px-2.5 py-[3px] text-left outline-none',
              'hover:bg-os-sky hover:text-white focus:bg-os-sky focus:text-white',
              'disabled:pointer-events-none disabled:text-os-dim/60',
            )}
          >
            {item.label}
          </button>
        ),
      )}
    </div>
  )
}
