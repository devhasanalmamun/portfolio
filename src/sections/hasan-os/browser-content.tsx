'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getImageProps } from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'

import { useOs } from '@/sections/hasan-os/os-context'
import { IOsSite, sites } from '@/sections/hasan-os/os-data'
import { cn } from '@/lib/utils'

const DEFAULT_SIZES = '(min-width: 1024px) 420px, 100vw'

// The preview's exact srcset as next/image renders it, so a preload hits the same cached file.
function previewImageProps(site: IOsSite, sizes: string) {
  return getImageProps({ src: site.imageSrc, alt: site.imageAlt, fill: true, sizes }).props
}

const preloadedPreviews = new Map<string, { image: HTMLImageElement; ready: Promise<void> }>()

function preloadPreview(site: IOsSite, sizes: string) {
  const key = `${site.id}|${sizes}`
  let entry = preloadedPreviews.get(key)
  if (!entry) {
    const { src, srcSet } = previewImageProps(site, sizes)
    const image = new window.Image()
    image.sizes = sizes
    image.srcset = srcSet ?? ''
    image.src = src
    const ready = image.decode().catch(() => {
      // Failed: forget it so the next attempt retries.
      preloadedPreviews.delete(key)
    })
    entry = { image, ready }
    preloadedPreviews.set(key, entry)
  }
  return entry.ready
}

export default function BrowserContent() {
  const { activeSiteId, showSite } = useOs()
  const site = sites.find((item) => item.id === activeSiteId) ?? sites[0]
  const siteIndex = sites.indexOf(site)
  const stripRef = useRef<HTMLDivElement>(null)
  const [overflow, setOverflow] = useState({ left: false, right: false })
  const previewRef = useRef<HTMLDivElement>(null)
  const [previewWidth, setPreviewWidth] = useState<number | null>(null)

  // The window can be resized or maximized, so a fixed `sizes` hint would keep serving the small variant stretched to
  // full screen. Track the real width (rounded up to 200px steps so a drag doesn't thrash) and let srcset follow it.
  useEffect(() => {
    const preview = previewRef.current
    if (!preview) return

    const observer = new ResizeObserver(([entry]) => {
      setPreviewWidth(Math.ceil(entry.contentRect.width / 200) * 200)
    })
    observer.observe(preview)

    return () => observer.disconnect()
  }, [])

  const sizes = previewWidth ? `${previewWidth}px` : DEFAULT_SIZES
  // The preview (and its caption) keeps showing the current project until the next screenshot is decoded, then the
  // new one fades in on top of the old one. Swapping straight away left a blank frame while the image downloaded.
  const [shown, setShown] = useState({ current: site.id, previous: site.id })

  useEffect(() => {
    if (site.id === shown.current) return

    let isCancelled = false
    // A very slow network shouldn't strand the old preview forever.
    const timeout = new Promise((resolve) => setTimeout(resolve, 1500))
    Promise.race([preloadPreview(site, sizes), timeout]).then(() => {
      if (!isCancelled) setShown((value) => ({ current: site.id, previous: value.current }))
    })

    return () => {
      isCancelled = true
    }
  }, [site, sizes, shown.current])

  // All nine previews are ~120 KB at the default window size; fetch them once the page is idle so switching is instant.
  useEffect(() => {
    if (!previewWidth) return
    const preloadAll = () => sites.forEach((item) => preloadPreview(item, `${previewWidth}px`))

    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(preloadAll, { timeout: 4000 })
      return () => window.cancelIdleCallback(id)
    }

    const id = setTimeout(preloadAll, 2000)
    return () => clearTimeout(id)
    // Only the first measured width: a maximized window would mean preloading every full-size screenshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewWidth === null])

  const shownSite = sites.find((item) => item.id === shown.current) ?? site
  const previousSite = sites.find((item) => item.id === shown.previous) ?? shownSite

  const measure = useCallback(() => {
    const strip = stripRef.current
    if (!strip) return
    setOverflow({
      left: strip.scrollLeft > 1,
      right: strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1,
    })
  }, [])

  useEffect(() => {
    const strip = stripRef.current
    if (!strip) return
    measure()
    const resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(strip)
    return () => resizeObserver.disconnect()
  }, [measure])

  // Keep the active tab visible, including when the terminal switches sites.
  useEffect(() => {
    stripRef.current
      ?.querySelector<HTMLElement>(`[data-site-id="${site.id}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
  }, [site.id])

  // Mouse wheels only scroll vertically, so turn that into sideways movement along the tabs.
  const onWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) event.currentTarget.scrollLeft += event.deltaY
  }

  const scrollTabs = (direction: -1 | 1) => {
    const strip = stripRef.current
    strip?.scrollBy({ left: direction * strip.clientWidth * 0.7, behavior: 'smooth' })
  }

  const showSiteAt = (index: number) => showSite(sites[(index + sites.length) % sites.length].id)

  return (
    <div className="flex h-full flex-col">
      <div className="relative bg-os-bar">
        <div
          ref={stripRef}
          role="tablist"
          aria-label="Web projects"
          onWheel={onWheel}
          onScroll={measure}
          className="os-no-scrollbar flex gap-0.5 overflow-x-auto px-2.5 pt-2"
        >
          {sites.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              data-site-id={item.id}
              aria-selected={item.id === site.id}
              onClick={() => showSite(item.id)}
              className={cn(
                'flex max-w-[170px] shrink-0 items-center gap-2 rounded-t-[9px] px-3.5 py-[7px] text-[11.5px] text-os-dim transition-colors hover:text-os-fg',
                item.id === site.id && 'bg-os-win2 text-os-fg',
              )}
            >
              <i className={cn('size-2 flex-none rounded-full bg-os-dim', item.id === site.id && 'bg-os-peach')} />
              <span className="truncate">{item.title}</span>
            </button>
          ))}
        </div>
        <TabScrollButton direction={-1} isVisible={overflow.left} onClick={() => scrollTabs(-1)} />
        <TabScrollButton direction={1} isVisible={overflow.right} onClick={() => scrollTabs(1)} />
      </div>

      <div className="flex items-center gap-2.5 border-b border-os-line bg-os-win2 px-3 py-2">
        <div className="flex text-os-dim">
          <button
            type="button"
            aria-label="Previous project"
            onClick={() => showSiteAt(siteIndex - 1)}
            className="grid size-5 place-items-center rounded hover:bg-os-bar hover:text-os-fg"
          >
            <ChevronLeft className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label="Next project"
            onClick={() => showSiteAt(siteIndex + 1)}
            className="grid size-5 place-items-center rounded hover:bg-os-bar hover:text-os-fg"
          >
            <ChevronRight className="size-3.5" />
          </button>
        </div>
        <div className="flex-1 truncate rounded-lg border border-os-line bg-os-bar px-3 py-1.5 text-xs text-os-dim">
          🔒 https://<span className="text-os-fg">{site.host}</span>
        </div>
        {site.href && (
          <a
            href={site.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-os-mint hover:text-os-peach"
          >
            open ↗
          </a>
        )}
      </div>

      <div ref={previewRef} className="relative min-h-0 flex-1 overflow-hidden bg-os-bar">
        {/* eslint-disable @next/next/no-img-element -- same props next/image renders, see previewImageProps */}
        {/* Keyed by project, so the outgoing screenshot stays the same element underneath and never re-mounts. */}
        {(previousSite.id === shownSite.id ? [shownSite] : [previousSite, shownSite]).map((item) => (
          <img
            key={item.id}
            {...previewImageProps(item, sizes)}
            alt={item.id === shownSite.id ? item.imageAlt : ''}
            className={cn(
              'object-cover object-top',
              item.id === shownSite.id && previousSite.id !== shownSite.id && 'animate-in duration-300 fade-in',
            )}
          />
        ))}
        {/* eslint-enable @next/next/no-img-element */}
        <div className="absolute right-2.5 bottom-2.5 left-2.5 rounded-[10px] border border-os-line bg-os-wall/90 px-3 py-2.5 backdrop-blur-md">
          <h4 className="font-os-display text-[17px] font-semibold tracking-tight text-os-fg">{shownSite.title}</h4>
          <p className="mt-1 line-clamp-2 text-[10.5px] leading-normal text-[#b7c3d0]">{shownSite.description}</p>
          <p className="mt-1.5 line-clamp-2 text-[10px] leading-normal text-os-mint">{shownSite.techs.join(' · ')}</p>
        </div>
      </div>
    </div>
  )
}

// Fades the clipped edge of the tab strip and offers a click target for mice without sideways scrolling.
function TabScrollButton(props: { direction: -1 | 1; isVisible: boolean; onClick: () => void }) {
  const isLeft = props.direction === -1

  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-y-0 flex w-12 items-center transition-opacity',
        isLeft ? 'left-0 justify-start bg-linear-to-r' : 'right-0 justify-end bg-linear-to-l',
        'from-os-bar from-40% to-transparent',
        props.isVisible ? 'opacity-100' : 'opacity-0',
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        onClick={props.onClick}
        className={cn(
          'mx-1 mt-2 grid size-5 place-items-center rounded-full text-os-dim hover:bg-os-win2 hover:text-os-fg',
          props.isVisible && 'pointer-events-auto',
        )}
      >
        {isLeft ? <ChevronLeft className="size-3.5" /> : <ChevronRight className="size-3.5" />}
      </button>
    </div>
  )
}
