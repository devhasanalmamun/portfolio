'use client'

import { motion, Reorder } from 'framer-motion'
import { Github } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { OsIcon, OsIconName } from '@/sections/hasan-os/os-icons'
import ContactForm from '@/sections/hasan-os/contact-form'
import ContextMenu, { ContextMenuItem, IContextMenu } from '@/sections/hasan-os/context-menu'
import WallpaperPicker from '@/sections/hasan-os/wallpaper-picker'
import { WALLPAPERS } from '@/sections/hasan-os/wallpapers'
import { useOs, WindowId } from '@/sections/hasan-os/os-context'
import { apps, CONTACT } from '@/sections/hasan-os/os-data'
import { useDhakaTime } from '@/sections/hasan-os/use-dhaka-time'
import BrowserContent from '@/sections/hasan-os/browser-content'
import GamesContent from '@/sections/hasan-os/games-content'
import PhoneScreen from '@/sections/hasan-os/phone-screen'
import AboutCode from '@/sections/hasan-os/about-code'
import OsWindow from '@/sections/hasan-os/os-window'
import Terminal from '@/sections/hasan-os/terminal'
import { cn } from '@/lib/utils'

function MenuBar() {
  const time = useDhakaTime()

  return (
    <div className="fixed inset-x-0 top-0 z-[9999] flex h-7 items-center gap-5 border-b border-os-line bg-os-wall/85 px-3.5 text-xs text-os-dim backdrop-blur-md">
      <span className="font-semibold text-os-peach">◆ hasan-os</span>
      <span className="font-medium text-os-fg">Hasan Al Mamun</span>
      <span className="hidden xl:inline">Full-stack engineer</span>
      <span className="flex-1" />
      <span className="flex items-center gap-2 text-os-mint">
        <i className="os-live-dot size-2 rounded-full bg-os-mint" /> open to roles
      </span>
      <span>{apps.length} apps live</span>
      <span>Dhaka {time}</span>
    </div>
  )
}

type Launcher = { label: string; icon: OsIconName; window?: WindowId; href?: string }

const desktopIcons: Launcher[] = [
  { label: 'about.ts', icon: 'about', window: 'editor' },
  { label: 'web-work/', icon: 'web', window: 'browser' },
  { label: 'android/', icon: 'android', window: 'phone' },
  { label: 'wallpapers/', icon: 'folder', window: 'wallpapers' },
  { label: 'cv.pdf', icon: 'cv', href: CONTACT.cv },
  { label: 'games/', icon: 'games', window: 'games' },
]

// A drag ends with a pointerup on the same element, which the browser also reports as a click. Remember that a drag
// happened and swallow that one click, so moving an icon doesn't also open it.
function useDragClickGuard() {
  const wasDragged = useRef(false)

  return {
    onPointerDown: () => {
      wasDragged.current = false
    },
    onDragStart: () => {
      wasDragged.current = true
    },
    onClickCapture: (event: React.MouseEvent) => {
      if (!wasDragged.current) return
      event.preventDefault()
      event.stopPropagation()
      wasDragged.current = false
    },
  }
}

const launcherClassName =
  'block w-[84px] rounded-lg border border-transparent px-0.5 py-1.5 text-center hover:border-os-dim/25 hover:bg-os-dim/10'

function DesktopIcon(props: { icon: Launcher; constraintsRef: React.RefObject<HTMLDivElement | null> }) {
  const { openWindow } = useOs()
  const guard = useDragClickGuard()
  const { icon } = props

  const content = (
    <>
      <span className="mx-auto mb-1.5 block size-[46px] drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]">
        <OsIcon name={icon.icon} />
      </span>
      <span className="text-[11px] text-os-fg [text-shadow:0_1px_2px_#000]">{icon.label}</span>
    </>
  )

  // Free placement like a real desktop. Positions live only in this motion value, so a refresh puts icons back.
  return (
    <motion.div
      drag
      dragMomentum={false}
      dragElastic={0}
      dragConstraints={props.constraintsRef}
      whileDrag={{ scale: 1.06, zIndex: 10 }}
      {...guard}
      className="relative w-fit"
    >
      {icon.href ? (
        <a
          data-launcher={icon.label}
          href={icon.href}
          target="_blank"
          rel="noopener noreferrer"
          draggable={false}
          className={launcherClassName}
        >
          {content}
        </a>
      ) : (
        <button
          data-launcher={icon.label}
          type="button"
          onClick={() => openWindow(icon.window!)}
          className={launcherClassName}
        >
          {content}
        </button>
      )}
    </motion.div>
  )
}

function DesktopIcons(props: { constraintsRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <nav aria-label="Desktop" className="absolute top-[22px] left-[18px] z-[1] grid gap-3.5">
      {desktopIcons.map((icon) => (
        <DesktopIcon key={icon.label} icon={icon} constraintsRef={props.constraintsRef} />
      ))}
    </nav>
  )
}

function StickyNote(props: { constraintsRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <motion.aside
      drag
      dragMomentum={false}
      dragElastic={0}
      dragConstraints={props.constraintsRef}
      initial={{ rotate: 3 }}
      whileDrag={{ rotate: 0, scale: 1.04 }}
      className="absolute top-[30px] left-[140px] z-[2] hidden w-[210px] cursor-grab bg-os-sticky px-4 pt-4 pb-[18px] font-os-hand text-[22px] leading-[1.1] text-[#2b2111] shadow-[0_18px_30px_-10px_rgba(0,0,0,0.6)] before:absolute before:-top-2.5 before:left-1/2 before:h-[22px] before:w-[70px] before:-translate-x-1/2 before:-rotate-3 before:bg-white/50 active:cursor-grabbing xl:block"
    >
      README
      <br />
      Hi, I&apos;m <b className="font-semibold text-[#b4380f]">Hasan</b>.
      <br />I build web apps in React + Laravel, AI features with RAG, and ship{' '}
      <b className="font-semibold text-[#b4380f]">Android apps</b> to Google Play.
      <br />
      Try the terminal →
      <small className="mt-2.5 block font-fira-code text-[10px] text-[#6a5524]">{CONTACT.email}</small>
    </motion.aside>
  )
}

const dockItems: Launcher[] = [
  { label: 'Terminal', icon: 'terminal', window: 'terminal' },
  { label: 'Android apps', icon: 'android', window: 'phone' },
  { label: 'Web work', icon: 'web', window: 'browser' },
  { label: 'about.ts', icon: 'about', window: 'editor' },
  { label: 'Games', icon: 'games', window: 'games' },
  { label: 'Wallpapers', icon: 'folder', window: 'wallpapers' },
  { label: 'Email Hasan', icon: 'mail', window: 'mail' },
  { label: 'WhatsApp Hasan', icon: 'whatsapp', href: CONTACT.whatsapp },
]

function DockItem(props: { item: Launcher }) {
  const { openWindow, openWindows } = useOs()
  const guard = useDragClickGuard()
  const { item } = props
  const isRunning = item.window && openWindows.includes(item.window)
  const className =
    'group relative grid size-[50px] place-items-center rounded-[13px] transition-transform duration-200 ease-[cubic-bezier(0.2,1.4,0.3,1)] hover:-translate-y-2 hover:scale-115'
  const inner = (
    <>
      <span className="pointer-events-none absolute bottom-[62px] rounded-md border border-os-line bg-os-bar px-2 py-0.5 text-[11px] font-normal whitespace-nowrap text-os-fg opacity-0 transition-opacity group-hover:opacity-100 group-aria-expanded:hidden">
        {item.label}
      </span>
      <OsIcon name={item.icon} />
      <i
        className={cn(
          'absolute -bottom-1.5 size-1 rounded-full bg-os-fg opacity-0 transition-opacity',
          isRunning && 'opacity-80',
        )}
      />
    </>
  )

  return (
    <Reorder.Item as="div" value={item} whileDrag={{ scale: 1.12, zIndex: 10 }} {...guard} className="relative">
      {item.href ? (
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          draggable={false}
          className={className}
        >
          {inner}
        </a>
      ) : (
        <button type="button" aria-label={item.label} onClick={() => openWindow(item.window!)} className={className}>
          {inner}
        </button>
      )}
    </Reorder.Item>
  )
}

function Dock() {
  // Sortable by dragging along the dock. Kept in state only: a refresh restores the default order.
  const [items, setItems] = useState(dockItems)

  return (
    <nav
      aria-label="Dock"
      className="fixed bottom-3 left-1/2 z-[9998] -translate-x-1/2 rounded-[20px] border border-os-line bg-os-bar/70 px-2.5 py-2 backdrop-blur-xl"
    >
      <Reorder.Group as="div" axis="x" values={items} onReorder={setItems} className="flex gap-2">
        {items.map((item) => (
          <DockItem key={item.label} item={item} />
        ))}
      </Reorder.Group>
    </nav>
  )
}

export default function HasanOsDesktop() {
  const deskRef = useRef<HTMLDivElement>(null)
  const { closeWindow, openWindow, openWindows, wallpaperId, setWallpaper, openGame } = useOs()
  const [isMounted, setIsMounted] = useState(false)
  const [contextMenu, setContextMenu] = useState<IContextMenu | null>(null)
  const closeContextMenu = useCallback(() => setContextMenu(null), [])

  const desktopMenu = (): ContextMenuItem[] => {
    const nextWallpaper = WALLPAPERS[(WALLPAPERS.findIndex((item) => item.id === wallpaperId) + 1) % WALLPAPERS.length]

    return [
      { label: 'New Terminal Window', onSelect: () => openWindow('terminal') },
      { label: 'Change Wallpaper…', onSelect: () => openWindow('wallpapers') },
      { label: `Next Wallpaper: ${nextWallpaper.name}`, onSelect: () => setWallpaper(nextWallpaper.id) },
      'separator',
      { label: 'Open about.ts', onSelect: () => openWindow('editor') },
      { label: 'Browse Web Work', onSelect: () => openWindow('browser') },
      { label: 'Android Apps', onSelect: () => openWindow('phone') },
      { label: 'Play Snake', onSelect: () => openGame('snake') },
      { label: 'Play Space Shooter', onSelect: () => openGame('shooter') },
      { label: 'Play Memory', onSelect: () => openGame('memory') },
      'separator',
      { label: 'Email Hasan', onSelect: () => openWindow('mail') },
      { label: 'Copy Email Address', onSelect: () => void navigator.clipboard?.writeText(CONTACT.email) },
      { label: 'Download CV', onSelect: () => window.open(CONTACT.cv, '_blank', 'noopener') },
      'separator',
      {
        label: 'Close All Windows',
        isDisabled: openWindows.length === 0,
        onSelect: () => openWindows.forEach((id) => closeWindow(id)),
      },
    ]
  }

  const launcherMenu = (label: string): ContextMenuItem[] => {
    const launcher = desktopIcons.find((icon) => icon.label === label)
    if (!launcher) return desktopMenu()
    const open = () => (launcher.href ? window.open(launcher.href, '_blank', 'noopener') : openWindow(launcher.window!))

    return [
      { label: 'Open', onSelect: open },
      'separator',
      launcher.href
        ? { label: 'Copy Link', onSelect: () => void navigator.clipboard?.writeText(launcher.href!) }
        : { label: 'Copy Name', onSelect: () => void navigator.clipboard?.writeText(launcher.label) },
    ]
  }

  // Right-clicks inside windows keep the browser's own menu, so text in the terminal or editor can still be copied.
  const openContextMenu = (event: React.MouseEvent) => {
    const target = event.target as HTMLElement
    if (target.closest('[data-os-window]')) return
    event.preventDefault()
    const launcher = target.closest<HTMLElement>('[data-launcher]')?.dataset.launcher
    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      items: launcher ? launcherMenu(launcher) : desktopMenu(),
    })
  }

  // On narrow or short screens there isn't room for the browser next to the name, so it starts closed there.
  useEffect(() => {
    if (!window.matchMedia('(min-width: 1280px) and (min-height: 820px)').matches) closeWindow('browser')
    setIsMounted(true)
  }, [closeWindow])

  return (
    <div className="hidden h-dvh overflow-hidden lg:block">
      <MenuBar />

      <div
        ref={deskRef}
        onContextMenu={openContextMenu}
        className="os-wallpaper fixed inset-x-0 top-7 bottom-0 overflow-hidden"
      >
        <div className="os-wallpaper-image absolute inset-0" />
        {/* Darkens whatever wallpaper is set just behind the name, so the heading always stays readable. */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_38%_30%_at_24%_78%,rgba(1,18,33,0.78),transparent_72%)]" />

        <header className="pointer-events-none absolute bottom-[118px] left-[130px] leading-[0.86]">
          <p className="mb-3.5 text-sm text-os-dim">{"// hello world, I'm"}</p>
          <p
            role="heading"
            aria-level={1}
            className="font-os-display text-[clamp(60px,6.4vw,112px)] font-extrabold tracking-[-0.03em] text-os-fg"
          >
            Hasan
            <br />
            Al Mamun<span className="text-os-peach">.</span>
          </p>
          <p className="mt-4 text-sm text-[#9fb2c6]">
            Full-stack engineer · <span className="text-os-mint">React · Laravel · RAG / AI · Kotlin</span>
          </p>
          {/* The header ignores the pointer so it never blocks the desktop; the link opts back in. */}
          <a
            href={CONTACT.github}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto mt-4 inline-flex items-center gap-2 text-sm text-os-dim transition-colors hover:text-os-fg"
          >
            <Github className="size-4" aria-hidden />
            github.com/devhasanalmamun <span className="text-os-peach">↗</span>
          </a>
        </header>

        <DesktopIcons constraintsRef={deskRef} />
        <StickyNote constraintsRef={deskRef} />

        <OsWindow
          id="terminal"
          title="hasan@dhaka: ~ — zsh"
          constraintsRef={deskRef}
          className="top-[30px] left-[120px] h-[380px] w-[min(580px,calc(100vw-560px))] xl:left-[380px] xl:w-[min(580px,calc(100vw-800px))] 2xl:w-[580px]"
        >
          <Terminal variant="desktop" />
        </OsWindow>

        <OsWindow
          id="browser"
          title="web-work — Browser"
          constraintsRef={deskRef}
          className={cn(
            'top-[426px] left-[max(560px,calc(100vw-800px))] h-[min(350px,calc(100dvh-28px-426px-96px))] min-h-[260px] w-[330px] 2xl:w-[380px]',
            !isMounted && 'max-xl:hidden [@media(max-height:819px)]:hidden',
          )}
        >
          <BrowserContent />
        </OsWindow>

        <OsWindow
          id="editor"
          title="about.ts — hasan-portfolio"
          constraintsRef={deskRef}
          className="top-[90px] left-[calc(50%-300px)] h-[min(510px,calc(100dvh-28px-90px-96px))] w-[600px]"
        >
          <AboutCode />
        </OsWindow>

        <OsWindow
          id="mail"
          title="New message — Mail"
          constraintsRef={deskRef}
          className="top-[70px] left-[calc(50%-270px)] h-[min(470px,calc(100dvh-28px-70px-96px))] w-[540px]"
        >
          <ContactForm className="h-full" />
        </OsWindow>

        <OsWindow
          id="wallpapers"
          title="wallpapers — Finder"
          constraintsRef={deskRef}
          className="top-[60px] left-[calc(50%-360px)] h-[min(600px,calc(100dvh-28px-60px-96px))] w-[720px]"
        >
          <WallpaperPicker />
        </OsWindow>

        <OsWindow
          id="games"
          title="games — Arcade"
          isResizable={false}
          constraintsRef={deskRef}
          className="top-[50px] left-[calc(50%-300px)]"
        >
          <GamesContent />
        </OsWindow>

        <OsWindow
          id="phone"
          title={`android — ${apps.length} apps live`}
          isResizable={false}
          constraintsRef={deskRef}
          className="top-10 right-10 w-[340px] 2xl:right-[60px]"
          bodyClassName="py-4"
        >
          <div className="relative mx-auto h-[min(620px,calc(100dvh-28px-40px-36px-32px-96px))] min-h-[520px] w-[300px] rounded-[44px] bg-[#05080d] p-2.5 shadow-[0_0_0_2px_#1d2a38,0_40px_90px_-20px_rgba(0,0,0,0.9),inset_0_0_0_2px_#0e1620]">
            <PhoneScreen className="rounded-[35px]" />
          </div>
        </OsWindow>
      </div>

      <Dock />

      {contextMenu && <ContextMenu {...contextMenu} onClose={closeContextMenu} />}
    </div>
  )
}
