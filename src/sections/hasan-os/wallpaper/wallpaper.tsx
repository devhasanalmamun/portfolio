'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

// three.js loads in its own chunk after the page is interactive, so it never delays the first paint.
const TerrainWallpaper = dynamic(() => import('@/sections/hasan-os/wallpaper/terrain-wallpaper'), { ssr: false })

// Matches the lg breakpoint where the desktop layout is shown.
const DESKTOP_QUERY = '(min-width: 1024px)'

export default function Wallpaper() {
  const [isDesktop, setIsDesktop] = useState(false)

  // The desktop is only CSS-hidden on phones, so without this check they would download and animate it unseen.
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY)
    const update = () => setIsDesktop(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return isDesktop ? <TerrainWallpaper /> : null
}
