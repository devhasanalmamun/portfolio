'use client'

import { animate, AnimatePresence, motion, useDragControls, useMotionValue } from 'framer-motion'
import { RefObject, useRef, useState } from 'react'

import { useOs, WindowId } from '@/sections/hasan-os/os-context'
import { cn } from '@/lib/utils'

interface IProps {
  id: WindowId
  title: string
  className?: string
  bodyClassName?: string
  isResizable?: boolean
  constraintsRef: RefObject<HTMLDivElement | null>
  children: React.ReactNode
}

// Fills the desktop, leaving a gutter and room for the dock.
const MAXIMIZED_STYLE = { top: 8, left: 8, width: 'calc(100% - 16px)', height: 'calc(100% - 96px)' }

const glyphClassName =
  'size-2 opacity-0 transition-opacity group-hover/lights:opacity-100 group-focus-within/lights:opacity-100'

function CloseGlyph() {
  return (
    <svg viewBox="0 0 8 8" className={glyphClassName} aria-hidden>
      <path
        d="M1.75 1.75l4.5 4.5M6.25 1.75l-4.5 4.5"
        stroke="rgba(77,0,0,0.9)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function MinimizeGlyph() {
  return (
    <svg viewBox="0 0 8 8" className={glyphClassName} aria-hidden>
      <path d="M1.5 4h5" stroke="rgba(90,50,0,0.9)" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

function ZoomGlyph(props: { isMaximized: boolean }) {
  return (
    <svg viewBox="0 0 8 8" className={glyphClassName} aria-hidden>
      {props.isMaximized ? (
        <path d="M4.4 0.9v2.7h2.7zM3.6 7.1V4.4H0.9z" fill="rgba(0,70,0,0.9)" />
      ) : (
        <path d="M1.4 4.4V1.4h3zM6.6 3.6v3h-3z" fill="rgba(0,70,0,0.9)" />
      )}
    </svg>
  )
}

export default function OsWindow(props: IProps) {
  const { openWindows, minimizedWindows, stack, focusWindow, closeWindow, minimizeWindow } = useOs()
  const dragControls = useDragControls()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const restoreOffset = useRef({ x: 0, y: 0 })
  const [isMaximized, setIsMaximized] = useState(false)

  const isResizable = props.isResizable ?? true
  const isOpen = openWindows.includes(props.id)
  const isMinimized = minimizedWindows.includes(props.id)
  const isFocused = stack.at(-1) === props.id && !isMinimized
  const zIndex = 10 + stack.indexOf(props.id)

  const toggleMaximized = () => {
    if (!isResizable) return

    if (isMaximized) {
      animate(x, restoreOffset.current.x, { duration: 0.3, ease: 'easeOut' })
      animate(y, restoreOffset.current.y, { duration: 0.3, ease: 'easeOut' })
    } else {
      restoreOffset.current = { x: x.get(), y: y.get() }
      animate(x, 0, { duration: 0.3, ease: 'easeOut' })
      animate(y, 0, { duration: 0.3, ease: 'easeOut' })
    }

    setIsMaximized((value) => !value)
  }

  const close = () => {
    setIsMaximized(false)
    x.set(0)
    y.set(0)
    closeWindow(props.id)
  }

  const lightClassName = (color: string) =>
    cn(
      'grid size-3 place-items-center rounded-full bg-[#2a3a4c] transition-colors group-hover/lights:bg-(--light)',
      isFocused && 'bg-(--light)',
      color,
    )

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.section
          key={props.id}
          aria-label={props.title}
          aria-hidden={isMinimized || undefined}
          inert={isMinimized}
          drag={!isMaximized}
          dragControls={dragControls}
          dragListener={false}
          dragMomentum={false}
          dragElastic={0}
          dragConstraints={props.constraintsRef}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={isMinimized ? { opacity: 0, scale: 0.25 } : { opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          onPointerDown={() => focusWindow(props.id)}
          style={{ x, y, zIndex, transformOrigin: '50% 100%', ...(isMaximized ? MAXIMIZED_STYLE : {}) }}
          className={cn(
            'absolute flex flex-col overflow-hidden rounded-xl border border-os-line bg-os-win shadow-[0_30px_80px_-20px_rgba(0,0,0,0.75)] transition-[top,left,width,height,translate,box-shadow] duration-300 ease-out',
            isFocused && 'shadow-[0_40px_100px_-20px_rgba(0,0,0,0.85),0_0_0_1px_rgba(254,165,95,0.35)]',
            // Minimizing slides the window down toward the dock while it shrinks.
            isMinimized && 'pointer-events-none translate-y-[45vh]',
            props.className,
          )}
        >
          <div
            onPointerDown={(event) => {
              if (!isMaximized) dragControls.start(event)
            }}
            onDoubleClick={toggleMaximized}
            className={cn(
              'flex h-9 flex-none touch-none items-center border-b border-os-line bg-os-bar pr-3',
              !isMaximized && 'cursor-grab active:cursor-grabbing',
            )}
          >
            {/* The whole block around the buttons is a no-drag zone, so near-misses don't move the window. */}
            <div
              className="group/lights flex h-full cursor-default items-center gap-2 pr-5 pl-3"
              onPointerDown={(event) => event.stopPropagation()}
              onDoubleClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                aria-label={`Close ${props.title}`}
                onClick={close}
                className={lightClassName('[--light:#ff5f57]')}
              >
                <CloseGlyph />
              </button>
              <button
                type="button"
                aria-label={`Minimize ${props.title}`}
                onClick={() => minimizeWindow(props.id)}
                className={lightClassName('[--light:#febc2e]')}
              >
                <MinimizeGlyph />
              </button>
              {isResizable ? (
                <button
                  type="button"
                  aria-label={`${isMaximized ? 'Restore' : 'Maximize'} ${props.title}`}
                  onClick={toggleMaximized}
                  className={lightClassName('[--light:#28c840]')}
                >
                  <ZoomGlyph isMaximized={isMaximized} />
                </button>
              ) : (
                <span aria-hidden className="size-3 rounded-full bg-[#2a3a4c]" />
              )}
            </div>
            <p className="mr-[72px] flex-1 truncate text-center text-xs text-os-dim select-none">{props.title}</p>
          </div>

          <div className={cn('min-h-0 flex-1', props.bodyClassName)}>{props.children}</div>
        </motion.section>
      )}
    </AnimatePresence>
  )
}
