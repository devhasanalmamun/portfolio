'use client'

import Image from 'next/image'

import { useOs } from '@/sections/hasan-os/os-context'
import { sites } from '@/sections/hasan-os/os-data'
import { cn } from '@/lib/utils'

export default function BrowserContent() {
  const { activeSiteId, showSite } = useOs()
  const site = sites.find((item) => item.id === activeSiteId) ?? sites[0]

  return (
    <div className="flex h-full flex-col">
      <div
        role="tablist"
        aria-label="Web projects"
        className="os-no-scrollbar flex gap-0.5 overflow-x-auto bg-os-bar px-2.5 pt-2"
      >
        {sites.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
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

      <div className="flex items-center gap-2.5 border-b border-os-line bg-os-win2 px-3 py-2">
        <span className="text-os-dim">‹ ›</span>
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

      <div className="relative min-h-0 flex-1 overflow-hidden bg-white">
        <Image
          key={site.id}
          src={site.imageSrc}
          alt={site.imageAlt}
          fill
          sizes="(min-width: 1024px) 420px, 100vw"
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
