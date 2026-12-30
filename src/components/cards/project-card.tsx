import { GlobeIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { IProjectCard } from '@/types/global'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface IProps {
  project: IProjectCard
  wrapperClassName?: string
}

export default function ProjectCard(props: IProps) {
  return (
    <div
      className={cn(
        'flex w-full flex-col gap-5 rounded-2xl border border-slate-800 bg-theme-backdrop',
        props.wrapperClassName,
      )}
    >
      {/* Title */}
      <div className="flex items-center justify-between gap-3 px-4 pt-4">
        <h3 className="text-base text-primary">
          <span className="text-theme-foreground">{'// '}</span>
          <span>_{props.project.title}</span>
        </h3>
      </div>

      {/* Image Container */}
      <div className="relative h-40 w-full overflow-hidden">
        <Image
          src={props.project.imageSrc}
          className="h-full w-full object-cover"
          width={580}
          height={460}
          loading="eager"
          alt={props.project.imageAlt}
        />
      </div>

      <div className="flex flex-1 flex-col gap-4 px-4 pb-4">
        {/* Description */}
        <p className="text-xs leading-relaxed text-theme-foreground">{props.project.description}</p>

        {/* Badges */}
        <div className="flex flex-wrap gap-2">
          {props.project.techs.map((tech) => (
            <Badge key={tech} variant="primary" className="shrink-0">
              {tech}
            </Badge>
          ))}
        </div>

        {/* View Project Button */}
        {props.project.href && (
          <Link
            href={props.project.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex w-fit items-center gap-2 rounded-lg bg-slate-700/70 px-4 py-2.5 text-xs text-slate-50 transition-colors hover:bg-slate-800/80"
          >
            <GlobeIcon className="size-3 text-slate-200" />
            <span>view-project</span>
          </Link>
        )}
      </div>
    </div>
  )
}
