'use client'

import Image from 'next/image'
import { useEffect } from 'react'

import { useOs } from '@/sections/hasan-os/os-context'
import { preloadWallpapers, WALLPAPERS } from '@/sections/hasan-os/wallpapers'
import { cn } from '@/lib/utils'

export default function WallpaperPicker() {
  const { wallpaperId, setWallpaper } = useOs()

  // Mounted only while the window is open, so this runs on open.
  useEffect(preloadWallpapers, [])

  return (
    <div className="h-full overflow-y-auto p-4">
      <p className="mb-3 text-xs text-os-dim">~/wallpapers — {WALLPAPERS.length} items · click to set</p>

      <div
        role="radiogroup"
        aria-label="Desktop wallpaper"
        className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4"
      >
        {WALLPAPERS.map((wallpaper) => {
          const isActive = wallpaper.id === wallpaperId

          return (
            <button
              key={wallpaper.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => setWallpaper(wallpaper.id)}
              className="group text-left"
            >
              <span
                className={cn(
                  'relative block aspect-video overflow-hidden rounded-lg border-2 transition-colors',
                  isActive ? 'border-os-peach' : 'border-os-line group-hover:border-os-dim',
                )}
              >
                {wallpaper.src ? (
                  <Image src={wallpaper.src} alt="" fill sizes="240px" className="object-cover" />
                ) : (
                  <span className="os-wallpaper absolute inset-0" />
                )}
              </span>
              <span className={cn('mt-1.5 block truncate text-xs', isActive ? 'text-os-peach' : 'text-os-fg')}>
                {wallpaper.name}
                {isActive && <span className="text-os-dim"> · current</span>}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
