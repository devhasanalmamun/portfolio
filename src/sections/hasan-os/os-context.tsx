'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'

import { sites } from '@/sections/hasan-os/os-data'

export type WindowId = 'terminal' | 'phone' | 'browser' | 'editor' | 'snake'

interface IOsContext {
  openWindows: WindowId[]
  stack: WindowId[]
  activeAppId: string | null
  activeSiteId: string
  openWindow: (id: WindowId) => void
  closeWindow: (id: WindowId) => void
  focusWindow: (id: WindowId) => void
  openApp: (id: string) => void
  closeApp: () => void
  showSite: (id: string) => void
}

const OsContext = createContext<IOsContext | null>(null)

const initialOpen: WindowId[] = ['browser', 'phone', 'terminal']

export function OsProvider(props: { children: React.ReactNode }) {
  const [openWindows, setOpenWindows] = useState<WindowId[]>(initialOpen)
  const [stack, setStack] = useState<WindowId[]>(initialOpen)
  const [activeAppId, setActiveAppId] = useState<string | null>(null)
  const [activeSiteId, setActiveSiteId] = useState<string>(sites[0]?.id ?? '')

  const focusWindow = useCallback((id: WindowId) => {
    setStack((current) => (current.at(-1) === id ? current : [...current.filter((item) => item !== id), id]))
  }, [])

  const openWindow = useCallback(
    (id: WindowId) => {
      setOpenWindows((current) => (current.includes(id) ? current : [...current, id]))
      focusWindow(id)
    },
    [focusWindow],
  )

  const closeWindow = useCallback((id: WindowId) => {
    setOpenWindows((current) => current.filter((item) => item !== id))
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
      stack,
      activeAppId,
      activeSiteId,
      openWindow,
      closeWindow,
      focusWindow,
      openApp,
      closeApp,
      showSite,
    }),
    [openWindows, stack, activeAppId, activeSiteId, openWindow, closeWindow, focusWindow, openApp, closeApp, showSite],
  )

  return <OsContext.Provider value={value}>{props.children}</OsContext.Provider>
}

export function useOs() {
  const context = useContext(OsContext)

  if (!context) throw new Error('useOs must be used inside OsProvider')

  return context
}
