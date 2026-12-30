'use client'

import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

import { GlobeGlyph, glyphStyles, PhoneGlyph, WhatsAppGlyph } from '@/sections/hasan-os/os-icons'
import ContactForm from '@/sections/hasan-os/contact-form'
import Wallpaper from '@/sections/hasan-os/wallpaper/wallpaper'
import { useOs, WindowId } from '@/sections/hasan-os/os-context'
import { apps, CONTACT } from '@/sections/hasan-os/os-data'
import { useDhakaTime } from '@/sections/hasan-os/use-dhaka-time'
import BrowserContent from '@/sections/hasan-os/browser-content'
import SnakeContent from '@/sections/hasan-os/snake-content'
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

const desktopIcons: { label: string; glyph: React.ReactNode; style: string; window?: WindowId; href?: string }[] = [
  { label: 'about.ts', glyph: '{}', style: glyphStyles.editor, window: 'editor' },
  { label: 'web-work/', glyph: <GlobeGlyph />, style: glyphStyles.browser, window: 'browser' },
  { label: 'android/', glyph: <PhoneGlyph />, style: glyphStyles.phone, window: 'phone' },
  { label: 'cv.pdf', glyph: 'CV', style: glyphStyles.cv, href: CONTACT.cv },
  { label: 'snake.exe', glyph: 'S', style: glyphStyles.snake, window: 'snake' },
]

function DesktopIcons() {
  const { openWindow } = useOs()

  return (
    <nav aria-label="Desktop" className="absolute top-[22px] left-[18px] z-[1] grid gap-3.5">
      {desktopIcons.map((icon) => {
        const content = (
          <>
            <span
              className={cn(
                'mx-auto mb-1.5 grid size-[46px] place-items-center rounded-[10px] text-xl font-semibold',
                icon.style,
              )}
            >
              {icon.glyph}
            </span>
            <span className="text-[11px] text-os-fg [text-shadow:0_1px_2px_#000]">{icon.label}</span>
          </>
        )
        const className =
          'block w-[84px] rounded-lg border border-transparent px-0.5 py-1.5 text-center hover:border-os-dim/25 hover:bg-os-dim/10'

        return icon.href ? (
          <a key={icon.label} href={icon.href} target="_blank" rel="noopener noreferrer" className={className}>
            {content}
          </a>
        ) : (
          <button key={icon.label} type="button" onClick={() => openWindow(icon.window!)} className={className}>
            {content}
          </button>
        )
      })}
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

const dockItems: {
  label: string
  glyph: React.ReactNode
  style: string
  window?: WindowId
  href?: string
}[] = [
  { label: 'Terminal', glyph: '>_', style: glyphStyles.terminal, window: 'terminal' },
  { label: 'Android apps', glyph: <PhoneGlyph />, style: glyphStyles.phone, window: 'phone' },
  { label: 'Web work', glyph: <GlobeGlyph />, style: glyphStyles.browser, window: 'browser' },
  { label: 'about.ts', glyph: '{}', style: glyphStyles.editor, window: 'editor' },
  { label: 'Snake', glyph: 'S', style: glyphStyles.snake, window: 'snake' },
  { label: 'Email Hasan', glyph: '@', style: glyphStyles.mail, window: 'mail' },
  { label: 'WhatsApp Hasan', glyph: <WhatsAppGlyph />, style: glyphStyles.whatsapp, href: CONTACT.whatsapp },
]

function Dock() {
  const { openWindow, openWindows } = useOs()

  return (
    <nav
      aria-label="Dock"
      className="fixed bottom-3 left-1/2 z-[9998] flex -translate-x-1/2 gap-2 rounded-[20px] border border-os-line bg-os-bar/70 px-2.5 py-2 backdrop-blur-xl"
    >
      {dockItems.map((item) => {
        const isRunning = item.window && openWindows.includes(item.window)
        const className = cn(
          'group relative grid size-[50px] place-items-center rounded-[13px] text-xl font-semibold transition-transform duration-200 ease-[cubic-bezier(0.2,1.4,0.3,1)] hover:-translate-y-2 hover:scale-115',
          item.style,
        )
        const inner = (
          <>
            <span className="pointer-events-none absolute bottom-[62px] rounded-md border border-os-line bg-os-bar px-2 py-0.5 text-[11px] font-normal whitespace-nowrap text-os-fg opacity-0 transition-opacity group-hover:opacity-100 group-aria-expanded:hidden">
              {item.label}
            </span>
            {item.glyph}
            <i
              className={cn(
                'absolute -bottom-1.5 size-1 rounded-full bg-os-fg opacity-0 transition-opacity',
                isRunning && 'opacity-80',
              )}
            />
          </>
        )

        return item.href ? (
          <a
            key={item.label}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            className={className}
          >
            {inner}
          </a>
        ) : (
          <button
            key={item.label}
            type="button"
            aria-label={item.label}
            onClick={() => openWindow(item.window!)}
            className={className}
          >
            {inner}
          </button>
        )
      })}
    </nav>
  )
}

export default function HasanOsDesktop() {
  const deskRef = useRef<HTMLDivElement>(null)
  const { closeWindow } = useOs()
  const [isMounted, setIsMounted] = useState(false)

  // On narrow or short screens there isn't room for the browser next to the name, so it starts closed there.
  useEffect(() => {
    if (!window.matchMedia('(min-width: 1280px) and (min-height: 820px)').matches) closeWindow('browser')
    setIsMounted(true)
  }, [closeWindow])

  return (
    <div className="hidden h-dvh overflow-hidden lg:block">
      <MenuBar />

      <div ref={deskRef} className="os-wallpaper fixed inset-x-0 top-7 bottom-0 overflow-hidden">
        <Wallpaper />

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
        </header>

        <DesktopIcons />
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
          id="snake"
          title="snake.exe"
          isResizable={false}
          constraintsRef={deskRef}
          className="top-[60px] left-[calc(50%-300px)]"
        >
          <SnakeContent />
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
    </div>
  )
}
