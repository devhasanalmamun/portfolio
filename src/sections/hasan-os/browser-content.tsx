'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'

import { useOs } from '@/sections/hasan-os/os-context'
import { sites } from '@/sections/hasan-os/os-data'
import { cn } from '@/lib/utils'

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

      <div ref={previewRef} className="relative min-h-0 flex-1 overflow-hidden bg-white">
        <Image
          key={site.id}
          src={site.imageSrc}
          alt={site.imageAlt}
          fill
          sizes={previewWidth ? `${previewWidth}px` : '(min-width: 1024px) 420px, 100vw'}
          className="animate-in object-cover object-top fade-in"
        />
        <div className="absolute right-2.5 bottom-2.5 left-2.5 rounded-[10px] border border-os-line bg-os-wall/90 px-3 py-2.5 backdrop-blur-md">
          <h4 className="font-os-display text-[17px] font-semibold tracking-tight text-os-fg">{site.title}</h4>
          <p className="mt-1 line-clamp-2 text-[10.5px] leading-normal text-[#b7c3d0]">{site.description}</p>
          <p className="mt-1.5 truncate text-[10px] text-os-mint">{site.techs.join(' · ')}</p>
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
