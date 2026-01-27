import { X } from 'lucide-react'

import ProjectCard from '@/components/cards/project-card'
import { ProjectFilter } from '@/types/global'
import projectsData from '@/data/projects'

interface IProps {
  activeProjectFilter: ProjectFilter
}

function getFilterLabel(filter: ProjectFilter) {
  if (filter === 'front-end') return 'Front End'
  if (filter === 'full-stack') return 'Full Stack'
  if (filter === 'mobile-app') return 'Mobile App'
  if (filter === 'vibe-code') return 'Vibe Code'
  return 'All'
}

export default function ProjectPageMainSection(props: IProps) {
  const visibleProjects =
    props.activeProjectFilter === 'all'
      ? projectsData
      : projectsData.filter((project) => project.category === props.activeProjectFilter)

  return (
    <div>
      {/* Project Current Filter */}
      <div className="border-b border-theme-stroke px-6">
        <p className="flex w-60 items-center justify-between gap-2 border-r border-theme-stroke py-3">
          <span className="text-theme-heading-foreground">{getFilterLabel(props.activeProjectFilter)}</span>
          <X className="mr-6 size-4" />
        </p>
      </div>

      {/* Project Cards */}
      <div className="custom-scrollbar grid h-158 grid-cols-1 gap-8 overflow-y-auto p-8 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {visibleProjects.map((project) => (
          <ProjectCard key={project.href} project={project} />
        ))}
      </div>
    </div>
  )
}
