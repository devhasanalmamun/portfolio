import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/lib/utils'
import { IconArrowRight } from '../icons'

interface ProjectCardProps {
  title: string
  description: string
  imageSrc: string
  imageAlt?: string
  href?: string
  techIcon?: React.ReactNode
  className?: string
}

export default function ProjectCard({
  title,
  description,
  imageSrc,
  imageAlt = 'Project thumbnail',
  href = '#',
  techIcon,
  className,
}: ProjectCardProps) {
  return (
    <div className={cn('flex w-full flex-col gap-5 rounded-2xl border border-slate-800 bg-theme-backdrop', className)}>
      {/* Title */}
      <div className="flex items-center justify-between gap-3 px-4 pt-4">
        <h3 className="text-base text-primary">
          <span className="text-theme-foreground">{'// '}</span>
          <span>_{title}</span>
        </h3>
        {techIcon ? <span className="shrink-0">{techIcon}</span> : null}
      </div>

      {/* Image Container */}
      <div className="relative overflow-hidden rounded-xl">
        <Image src={imageSrc} alt={imageAlt} width={370} height={200} className="aspect-video w-full object-cover" />
      </div>

      <div className="space-y-4 px-4 pb-4">
        {/* Description */}
        <p className="text-xs leading-relaxed text-theme-foreground">{description}</p>

        {/* View Project Button */}
        <Link
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-2 rounded-lg bg-slate-800 px-4 py-2.5 text-sm text-slate-50 transition-colors hover:bg-slate-800/80"
        >
          <span>view-project</span>
          <IconArrowRight className="size-2" />
        </Link>
      </div>
    </div>
  )
}
