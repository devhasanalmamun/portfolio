'use client'

import { useState } from 'react'

import ProjectPageSidebarSection from '@/sections/projects-page/project-page-sidebar-section'
import ProjectPageMainSection from '@/sections/projects-page/project-page-main-section'
import { ProjectFilter } from '@/types/global'

export default function Page() {
  const [activeProjectFilter, setActiveProjectFilter] = useState<ProjectFilter>('all')

  return (
    <div className="flex h-full">
      <div className="h-full w-[289px] border-r border-theme-stroke">
        <ProjectPageSidebarSection
          activeProjectFilter={activeProjectFilter}
          setActiveProjectFilter={setActiveProjectFilter}
        />
      </div>

      <div className="flex-1">
        <ProjectPageMainSection
          activeProjectFilter={activeProjectFilter}
          setActiveProjectFilter={setActiveProjectFilter}
        />
      </div>
    </div>
  )
}
