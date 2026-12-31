import Image from 'next/image'

import { cn } from '@/lib/utils'

export type OsIconName =
  | 'terminal'
  | 'android'
  | 'web'
  | 'about'
  | 'cv'
  | 'snake'
  | 'shooter'
  | 'memory'
  | 'runner'
  | 'breaker'
  | 'sweeper'
  | 'typer'
  | 'merge'
  | 'games'
  | 'mail'
  | 'whatsapp'
  | 'folder'

// App icons for hasan-os, each a full rounded tile with its own background, so callers only size and clip them.
export function OsIcon(props: { name: OsIconName; className?: string }) {
  return (
    <Image
      src={`/icons/${props.name}.png`}
      alt=""
      width={64}
      height={64}
      draggable={false}
      className={cn('size-full select-none', props.className)}
    />
  )
}
