'use client'

import { useEffect, useRef, useState } from 'react'
import Image, { getImageProps } from 'next/image'

import { apps, CONTACT, FEATURED_APP_ID, IOsApp } from '@/sections/hasan-os/os-data'
import { useOs, WindowId } from '@/sections/hasan-os/os-context'
import { OsIcon } from '@/sections/hasan-os/os-icons'
import { useDhakaTime } from '@/sections/hasan-os/use-dhaka-time'
import { cn } from '@/lib/utils'

const featuredApp = apps.find((app) => app.id === FEATURED_APP_ID)
const homeApps = apps.filter((app) => app.id !== FEATURED_APP_ID)
const gridApps = homeApps.slice(0, 8)
const dockApps = homeApps.slice(8)

// The app view's header image, with the exact srcset next/image renders, so a preload hits the same cached file.
function heroImageProps(app: IOsApp) {
  return getImageProps({ src: app.imageSrc, alt: app.imageAlt, fill: true, sizes: '300px' }).props
}

const preloadedHeroes = new Map<string, { image: HTMLImageElement; ready: Promise<void> }>()

// Started on hover, focus or press, so the header is usually decoded before the app finishes opening.
function preloadHero(app: IOsApp) {
  let entry = preloadedHeroes.get(app.id)
  if (!entry) {
    const { src, srcSet, sizes } = heroImageProps(app)
    const image = new window.Image()
    image.sizes = sizes ?? ''
    image.srcset = srcSet ?? ''
    image.src = src
    const ready = image.decode().catch(() => {
      // Failed: forget it so the next attempt retries.
      preloadedHeroes.delete(app.id)
    })
    entry = { image, ready }
    preloadedHeroes.set(app.id, entry)
  }
  return entry.ready
}

function AppIcon(props: { app: IOsApp; size?: 'md' | 'sm'; showLabel?: boolean }) {
  const { openApp } = useOs()

  return (
    <button
      type="button"
      data-app-id={props.app.id}
      aria-label={props.showLabel === false ? props.app.title : undefined}
      onClick={() => openApp(props.app.id)}
      onPointerEnter={() => preloadHero(props.app)}
      onPointerDown={() => preloadHero(props.app)}
      onFocus={() => preloadHero(props.app)}
      className="group flex min-w-0 flex-col items-center gap-1.5 transition-transform hover:-translate-y-0.5 active:scale-90"
    >
      <Image
        src={props.app.iconSrc ?? ''}
        alt=""
        width={96}
        height={96}
        className={cn(
          'rounded-[16px] shadow-[0_6px_14px_rgba(0,0,0,0.4)]',
          props.size === 'sm' ? 'size-[46px]' : 'size-[52px]',
        )}
      />
      {props.showLabel !== false && (
        <span className="w-full truncate text-center text-[9.5px] text-white">{props.app.title}</span>
      )}
    </button>
  )
}

// Same corner radius as the app icons beside them, clipping the desktop icon tiles to match.
const dockButtonClass =
  'grid size-[46px] place-items-center overflow-hidden rounded-[16px] shadow-[0_6px_14px_rgba(0,0,0,0.4)] transition-transform hover:-translate-y-0.5 active:scale-90'

// Opens the desktop window, and on the stacked mobile layout scrolls to the matching panel instead.
function WindowShortcut(props: { window: WindowId; panelId: string; label: string; children: React.ReactNode }) {
  const { openWindow } = useOs()

  return (
    <button
      type="button"
      aria-label={props.label}
      onClick={() => {
        openWindow(props.window)
        document.getElementById(props.panelId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }}
      className={dockButtonClass}
    >
      {props.children}
    </button>
  )
}

function AppView(props: { app: IOsApp | undefined; isOpen: boolean; origin: string; onBack: () => void }) {
  return (
    <div
      style={{ transformOrigin: props.origin }}
      className={cn(
        'os-no-scrollbar absolute inset-0 z-[4] flex flex-col overflow-y-auto bg-[#0a1624] transition-[transform,opacity] duration-[450ms] ease-[cubic-bezier(0.2,1,0.3,1)]',
        props.isOpen ? 'scale-100 opacity-100' : 'pointer-events-none scale-[0.1] opacity-0',
      )}
      aria-hidden={!props.isOpen}
    >
      {props.app && (
        <>
          <button
            type="button"
            onClick={props.onBack}
            aria-label="Back to home screen"
            className="absolute top-11 left-3 z-[6] grid size-8 place-items-center rounded-full bg-black/45 text-white backdrop-blur-md"
          >
            ‹
          </button>
          <div className="relative h-[190px] flex-none">
            {/* eslint-disable-next-line @next/next/no-img-element -- same props next/image would render, see heroImageProps */}
            <img {...heroImageProps(props.app)} className="object-cover object-left" />
          </div>
          <div className="px-4 pb-6">
            <Image
              src={props.app.iconSrc ?? ''}
              alt=""
              width={96}
              height={96}
              className="relative -mt-8 size-16 rounded-[18px] border-[3px] border-[#0a1624] shadow-[0_8px_20px_rgba(0,0,0,0.5)]"
            />
            <h3 className="mt-2.5 font-os-display text-2xl font-bold tracking-tight text-white">{props.app.title}</h3>
            <p className="text-[9.5px] text-os-dim">{props.app.packageId}</p>
            <p className="my-3 text-[11.5px] leading-relaxed text-[#c4d0dc]">{props.app.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {props.app.techs.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-os-mint/25 bg-os-mint/10 px-2 py-0.5 text-[9.5px] text-os-mint"
                >
                  {tech}
                </span>
              ))}
            </div>
            {props.app.href && (
              <a
                href={props.app.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex items-center justify-center gap-2 rounded-[14px] bg-os-mint p-3 text-xs font-semibold text-[#04131f] transition-colors hover:bg-os-peach"
              >
                ▶ Get it on Google Play
              </a>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default function PhoneScreen(props: { className?: string }) {
  const { activeAppId, openApp, closeApp } = useOs()
  const time = useDhakaTime()
  const screenRef = useRef<HTMLDivElement>(null)
  // All ten headers are ~140 KB together, so fetch them once the page is idle; opening any app then never shows an
  // empty header while the image downloads (measured ~560ms on a cold load before this).
  useEffect(() => {
    const preloadAll = () => apps.forEach(preloadHero)

    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(preloadAll, { timeout: 4000 })
      return () => window.cancelIdleCallback(id)
    }

    const id = setTimeout(preloadAll, 2000)
    return () => clearTimeout(id)
  }, [])

  // Which app the view shows and the icon it zooms from, always set together so a new app never opens showing the
  // previous one's page or zooming from the previous icon.
  const [shown, setShown] = useState<{ appId: string; origin: string } | null>(null)

  useEffect(() => {
    if (!activeAppId) return

    const app = apps.find((item) => item.id === activeAppId)
    const screen = screenRef.current
    const icon = screen?.querySelector<HTMLElement>(`[data-app-id="${activeAppId}"]`)
    let origin = '50% 50%'

    if (screen && icon) {
      const screenBox = screen.getBoundingClientRect()
      const iconBox = icon.getBoundingClientRect()
      origin = `${iconBox.left + iconBox.width / 2 - screenBox.left}px ${iconBox.top + iconBox.height / 2 - screenBox.top}px`
    }

    // Wait for the header image so it doesn't pop in mid-animation, but never longer than 300ms on a slow network.
    let isCancelled = false
    const timeout = new Promise((resolve) => setTimeout(resolve, 300))
    Promise.race([app ? preloadHero(app) : undefined, timeout]).then(() => {
      if (!isCancelled) setShown({ appId: activeAppId, origin })
    })

    return () => {
      isCancelled = true
    }
  }, [activeAppId])

  const shownApp = apps.find((app) => app.id === shown?.appId)
  const isAppOpen = !!activeAppId && shown?.appId === activeAppId

  return (
    <div ref={screenRef} className={cn('os-phone-wallpaper relative h-full w-full overflow-hidden', props.className)}>
      <div className="absolute top-3 left-1/2 z-[5] size-3 -translate-x-1/2 rounded-full bg-black" />
      <div className="flex justify-between px-[22px] pt-3 text-[11px] font-medium text-white">
        <span>{time}</span>
        <span>5G ▮▮▮ 92%</span>
      </div>

      {featuredApp && (
        <button
          type="button"
          data-app-id={featuredApp.id}
          onClick={() => openApp(featuredApp.id)}
          onPointerEnter={() => preloadHero(featuredApp)}
          onPointerDown={() => preloadHero(featuredApp)}
          onFocus={() => preloadHero(featuredApp)}
          className="relative mx-3.5 mt-[22px] mb-4 block h-[172px] w-[calc(100%-28px)] overflow-hidden rounded-3xl border border-white/10 bg-[#02040A] text-left shadow-[0_14px_30px_rgba(0,0,0,0.45)] transition-transform hover:-translate-y-0.5 active:scale-[0.97] [@media(max-height:819px)]:h-[128px]"
        >
          <span
            aria-hidden
            className="absolute inset-0 bg-no-repeat"
            style={{
              backgroundImage: `url(${featuredApp.imageSrc})`,
              backgroundSize: 'auto 165%',
              backgroundPosition: '66% 55%',
            }}
          />
          <span className="absolute inset-0 bg-[linear-gradient(90deg,#02040A_38%,rgba(2,4,10,0.55)_62%,rgba(2,4,10,0)_85%)]" />
          <span className="relative mt-3.5 ml-3.5 inline-block rounded-full bg-[#FFE08A] px-2 py-[3px] text-[8.5px] font-semibold tracking-[0.08em] text-[#02040A]">
            FEATURED · NEW NATIVE APP
          </span>
          <span className="relative mt-2.5 ml-3.5 block font-os-display text-2xl leading-none font-bold tracking-tight text-white">
            {featuredApp.title}
          </span>
          <span className="relative mt-1.5 ml-3.5 block w-[150px] text-[9.5px] leading-snug text-[#c9d3de] [@media(max-height:819px)]:hidden">
            Prayer, Quran, Hadith and zikr. No ads, no account.
          </span>
          <span className="absolute bottom-3 left-3.5 flex items-center gap-2 text-[9.5px] text-[#FFE08A]">
            <Image
              src={featuredApp.iconSrc ?? ''}
              alt=""
              width={44}
              height={44}
              className="size-[22px] rounded-[7px]"
            />
            Tap to open →
          </span>
        </button>
      )}

      <div className="grid grid-cols-4 gap-x-1.5 gap-y-4 px-3.5 pt-1">
        {gridApps.map((app) => (
          <AppIcon key={app.id} app={app} />
        ))}
      </div>

      <div className="absolute right-3.5 bottom-[30px] left-3.5 flex h-[70px] items-center justify-around rounded-[26px] bg-white/[0.07]">
        {dockApps.map((app) => (
          <AppIcon key={app.id} app={app} size="sm" showLabel={false} />
        ))}
        <WindowShortcut window="mail" panelId="contact" label="Email Hasan">
          <OsIcon name="mail" />
        </WindowShortcut>
        <a
          href={CONTACT.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp Hasan"
          className={dockButtonClass}
        >
          <OsIcon name="whatsapp" />
        </a>
        <WindowShortcut window="terminal" panelId="terminal" label="Open the terminal">
          <OsIcon name="terminal" />
        </WindowShortcut>
      </div>

      <AppView app={shownApp} isOpen={isAppOpen} origin={shown?.origin ?? '50% 50%'} onBack={closeApp} />

      <button
        type="button"
        aria-label="Home"
        onClick={closeApp}
        className="absolute bottom-[9px] left-1/2 z-[6] h-1 w-[110px] -translate-x-1/2 rounded bg-white/70"
      />
    </div>
  )
}
