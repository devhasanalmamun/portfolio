'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { GameId } from '@/sections/hasan-os/games-data'
import { sites } from '@/sections/hasan-os/os-data'
import {
  applyWallpaper,
  DEFAULT_WALLPAPER_ID,
  findWallpaper,
  WALLPAPER_STORAGE_KEY,
} from '@/sections/hasan-os/wallpapers'

export type WindowId = 'terminal' | 'phone' | 'browser' | 'editor' | 'games' | 'mail' | 'wallpapers'

interface IOsContext {
  openWindows: WindowId[]
  minimizedWindows: WindowId[]
  stack: WindowId[]
  activeAppId: string | null
  activeSiteId: string
  activeGameId: GameId | null
  // The phone layout's games panel. Kept apart from activeGameId: the desktop is only hidden by CSS on a phone,
  // so sharing it would mount a second copy of the game in the invisible desktop window.
  mobileGameId: GameId | null
  wallpaperId: string
  openWindow: (id: WindowId) => void
  closeWindow: (id: WindowId) => void
  minimizeWindow: (id: WindowId) => void
  focusWindow: (id: WindowId) => void
  openApp: (id: string) => void
  closeApp: () => void
  showSite: (id: string) => void
  openGame: (id: GameId | null) => void
  openMobileGame: (id: GameId | null) => void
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
  const [activeGameId, setActiveGameId] = useState<GameId | null>(null)
  const [mobileGameId, setMobileGameId] = useState<GameId | null>(null)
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
    // Reopening the games window starts at the folder, not inside the last game played.
    if (id === 'games') setActiveGameId(null)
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

  // null shows the games folder itself; an id opens that game inside the same window.
  const openGame = useCallback(
    (id: GameId | null) => {
      openWindow('games')
      setActiveGameId(id)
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
      activeGameId,
      mobileGameId,
      wallpaperId,
      openWindow,
      closeWindow,
      minimizeWindow,
      focusWindow,
      openApp,
      closeApp,
      showSite,
      openGame,
      openMobileGame: setMobileGameId,
      setWallpaper,
    }),
    [
      openWindows,
      minimizedWindows,
      stack,
      activeAppId,
      activeSiteId,
      activeGameId,
      mobileGameId,
      wallpaperId,
      openWindow,
      closeWindow,
      minimizeWindow,
      focusWindow,
      openApp,
      closeApp,
      showSite,
      openGame,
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
