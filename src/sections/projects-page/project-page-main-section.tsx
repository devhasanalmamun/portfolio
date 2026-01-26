import { X } from 'lucide-react'

import ProjectCard from '@/components/cards/project-card'
import { IconCss, IconHtml, IconLaravel, IconNextjs, IconReact } from '@/components/icons'
import { cn } from '@/lib/utils'
import { ProjectFilter } from '@/types/global'

interface IProps {
  activeProjectFilter: ProjectFilter
  setActiveProjectFilter: (projectFilter: ProjectFilter) => void
}

const projects = [
  {
    title: 'Equiliun',
    description:
      'Equiliun’s solutions are proven to propel economic and environmental sustainability. Our products produce results, promote change, and make an impact.',
    imageSrc: '/assets/images/projects/equiliun.png',
    tech: 'react' as const,
    href: 'https://equiliun.com/',
  },
]

function getFilterLabel(filter: ProjectFilter) {
  if (filter === 'nextjs') return 'Nextjs'
  return filter.toUpperCase()
}

function getTechIcon(tech: Exclude<ProjectFilter, 'all'>) {
  const base = 'size-5 text-slate-500'
  switch (tech) {
    case 'html':
      return <IconHtml className={base} />
    case 'css':
      return <IconCss className={base} />
    case 'react':
      return <IconReact className={base} />
    case 'nextjs':
      return <IconNextjs className={base} />
    case 'laravel':
      return <IconLaravel className={base} />
  }
}

export default function ProjectPageMainSection(props: IProps) {
  const visibleProjects =
    props.activeProjectFilter === 'all'
      ? projects
      : projects.filter((project) => project.tech === props.activeProjectFilter)

  return (
    <div>
      {/* Project Current Filter */}
      <div className="border-b border-theme-stroke px-6">
        <p className="flex w-60 items-center justify-between gap-2 border-r border-theme-stroke py-3">
          <span className="text-theme-heading-foreground">
            {props.activeProjectFilter === 'all' ? 'All' : getFilterLabel(props.activeProjectFilter)}
          </span>
          <button
            type="button"
            className={cn('mr-6', props.activeProjectFilter === 'all' && 'invisible')}
            onClick={() => props.setActiveProjectFilter('all')}
            aria-label="Clear project filter"
          >
            <X className="size-4" />
          </button>
        </p>
      </div>

      {/* Project Cards */}
      <div className="grid grid-cols-3 gap-8 p-8">
        {visibleProjects.map((project) => (
          <ProjectCard
            key={project.href}
            title={project.title}
            description={project.description}
            imageSrc={project.imageSrc}
            techIcon={getTechIcon(project.tech)}
            href={project.href}
          />
        ))}
      </div>
    </div>
  )
}
