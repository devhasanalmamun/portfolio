'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { sites } from '@/sections/hasan-os/os-data'
import {
  applyWallpaper,
  DEFAULT_WALLPAPER_ID,
  findWallpaper,
  WALLPAPER_STORAGE_KEY,
} from '@/sections/hasan-os/wallpapers'

export type WindowId = 'terminal' | 'phone' | 'browser' | 'editor' | 'snake' | 'mail' | 'wallpapers'

interface IOsContext {
  openWindows: WindowId[]
  minimizedWindows: WindowId[]
  stack: WindowId[]
  activeAppId: string | null
  activeSiteId: string
  wallpaperId: string
  openWindow: (id: WindowId) => void
  closeWindow: (id: WindowId) => void
  minimizeWindow: (id: WindowId) => void
  focusWindow: (id: WindowId) => void
  openApp: (id: string) => void
  closeApp: () => void
  showSite: (id: string) => void
  setWallpaper: (id: string) => void
}

const OsContext = createContext<IOsContext | null>(null)

const initialOpen: WindowId[] = ['browser', 'phone', 'terminal']

export function OsProvider(props: { children: React.ReactNode }) {
  const [openWindows, setOpenWindows] = useState<WindowId[]>(initialOpen)
  const [minimizedWindows, setMinimizedWindows] = useState<WindowId[]>([])
  const [stack, setStack] = useState<WindowId[]>(initialOpen)
  const [activeAppId, setActiveAppId] = useState<string | null>(null)
  const [activeSiteId, setActiveSiteId] = useState<string>(sites[0]?.id ?? '')
  const [wallpaperId, setWallpaperId] = useState(DEFAULT_WALLPAPER_ID)

  // The boot script already painted the saved wallpaper; this only syncs React state for the picker.
  useEffect(() => {
    try {
      setWallpaperId(findWallpaper(localStorage.getItem(WALLPAPER_STORAGE_KEY)).id)
    } catch {
      // Storage blocked: keep the default.
    }
  }, [])

  const setWallpaper = useCallback((id: string) => {
    setWallpaperId(id)
    void applyWallpaper(id)
    try {
      localStorage.setItem(WALLPAPER_STORAGE_KEY, id)
    } catch {
      // Storage blocked: the choice lasts for this visit only.
    }
  }, [])

  const focusWindow = useCallback((id: WindowId) => {
    setStack((current) => (current.at(-1) === id ? current : [...current.filter((item) => item !== id), id]))
  }, [])

  const openWindow = useCallback(
    (id: WindowId) => {
      setOpenWindows((current) => (current.includes(id) ? current : [...current, id]))
      setMinimizedWindows((current) => current.filter((item) => item !== id))
      focusWindow(id)
    },
    [focusWindow],
  )

  const closeWindow = useCallback((id: WindowId) => {
    setOpenWindows((current) => current.filter((item) => item !== id))
    setMinimizedWindows((current) => current.filter((item) => item !== id))
  }, [])

  // Minimized windows stay mounted (and keep their state, like terminal history) and remain "running" in the dock.
  const minimizeWindow = useCallback((id: WindowId) => {
    setMinimizedWindows((current) => (current.includes(id) ? current : [...current, id]))
  }, [])

  const openApp = useCallback(
    (id: string) => {
      openWindow('phone')
      setActiveAppId(id)
    },
    [openWindow],
  )

  const closeApp = useCallback(() => setActiveAppId(null), [])

  const showSite = useCallback(
    (id: string) => {
      openWindow('browser')
      setActiveSiteId(id)
    },
    [openWindow],
  )

  const value = useMemo(
    () => ({
      openWindows,
      minimizedWindows,
      stack,
      activeAppId,
      activeSiteId,
      wallpaperId,
      openWindow,
      closeWindow,
      minimizeWindow,
      focusWindow,
      openApp,
      closeApp,
      showSite,
      setWallpaper,
    }),
    [
      openWindows,
      minimizedWindows,
      stack,
      activeAppId,
      activeSiteId,
      wallpaperId,
      openWindow,
      closeWindow,
      minimizeWindow,
      focusWindow,
      openApp,
      closeApp,
      showSite,
      setWallpaper,
    ],
  )

  return <OsContext.Provider value={value}>{props.children}</OsContext.Provider>
}

export function useOs() {
  const context = useContext(OsContext)

  if (!context) throw new Error('useOs must be used inside OsProvider')

  return context
}
