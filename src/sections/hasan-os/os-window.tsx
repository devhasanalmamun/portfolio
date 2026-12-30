'use client'

import { AnimatePresence, motion, useDragControls } from 'framer-motion'
import { RefObject } from 'react'

import { useOs, WindowId } from '@/sections/hasan-os/os-context'
import { cn } from '@/lib/utils'

interface IProps {
  id: WindowId
  title: string
  className?: string
  bodyClassName?: string
  constraintsRef: RefObject<HTMLDivElement | null>
  children: React.ReactNode
}

export default function OsWindow(props: IProps) {
  const { openWindows, stack, focusWindow, closeWindow } = useOs()
  const dragControls = useDragControls()

  const isOpen = openWindows.includes(props.id)
  const isFocused = stack.at(-1) === props.id
  const zIndex = 10 + stack.indexOf(props.id)

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.section
          key={props.id}
          aria-label={props.title}
          drag
          dragControls={dragControls}
          dragListener={false}
          dragMomentum={false}
          dragElastic={0}
          dragConstraints={props.constraintsRef}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
          onPointerDown={() => focusWindow(props.id)}
          style={{ zIndex }}
          className={cn(
            'absolute flex flex-col overflow-hidden rounded-xl border border-os-line bg-os-win shadow-[0_30px_80px_-20px_rgba(0,0,0,0.75)] transition-shadow',
            isFocused && 'shadow-[0_40px_100px_-20px_rgba(0,0,0,0.85),0_0_0_1px_rgba(254,165,95,0.35)]',
            props.className,
          )}
        >
          <div
            onPointerDown={(event) => dragControls.start(event)}
            className="flex h-9 flex-none cursor-grab touch-none items-center gap-2.5 border-b border-os-line bg-os-bar px-3 active:cursor-grabbing"
          >
            <div className="flex gap-[7px]" onPointerDown={(event) => event.stopPropagation()}>
              <button
                type="button"
                aria-label={`Close ${props.title}`}
                onClick={() => closeWindow(props.id)}
                className={cn('size-3 rounded-full bg-[#2a3a4c]', isFocused && 'bg-[#ff5f57]')}
              />
              <button
                type="button"
                aria-label={`Minimize ${props.title}`}
                onClick={() => closeWindow(props.id)}
                className={cn('size-3 rounded-full bg-[#2a3a4c]', isFocused && 'bg-[#febc2e]')}
              />
              <span className={cn('size-3 rounded-full bg-[#2a3a4c]', isFocused && 'bg-[#28c840]')} />
            </div>
            <p className="mr-12 flex-1 truncate text-center text-xs text-os-dim">{props.title}</p>
          </div>

          <div className={cn('min-h-0 flex-1', props.bodyClassName)}>{props.children}</div>
        </motion.section>
      )}
    </AnimatePresence>
  )
}
