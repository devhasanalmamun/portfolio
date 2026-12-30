'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'

import { sites } from '@/sections/hasan-os/os-data'

export type WindowId = 'terminal' | 'phone' | 'browser' | 'editor' | 'snake' | 'mail'

interface IOsContext {
  openWindows: WindowId[]
  minimizedWindows: WindowId[]
  stack: WindowId[]
  activeAppId: string | null
  activeSiteId: string
  openWindow: (id: WindowId) => void
  closeWindow: (id: WindowId) => void
  minimizeWindow: (id: WindowId) => void
  focusWindow: (id: WindowId) => void
  openApp: (id: string) => void
  closeApp: () => void
  showSite: (id: string) => void
}

const OsContext = createContext<IOsContext | null>(null)

const initialOpen: WindowId[] = ['browser', 'phone', 'terminal']

export function OsProvider(props: { children: React.ReactNode }) {
  const [openWindows, setOpenWindows] = useState<WindowId[]>(initialOpen)
  const [minimizedWindows, setMinimizedWindows] = useState<WindowId[]>([])
  const [stack, setStack] = useState<WindowId[]>(initialOpen)
  const [activeAppId, setActiveAppId] = useState<string | null>(null)
  const [activeSiteId, setActiveSiteId] = useState<string>(sites[0]?.id ?? '')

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
      openWindow,
      closeWindow,
      minimizeWindow,
      focusWindow,
      openApp,
      closeApp,
      showSite,
    }),
    [
      openWindows,
      minimizedWindows,
      stack,
      activeAppId,
      activeSiteId,
      openWindow,
      closeWindow,
      minimizeWindow,
      focusWindow,
      openApp,
      closeApp,
      showSite,
    ],
  )

  return <OsContext.Provider value={value}>{props.children}</OsContext.Provider>
}

export function useOs() {
  const context = useContext(OsContext)

  if (!context) throw new Error('useOs must be used inside OsProvider')

  return context
}
