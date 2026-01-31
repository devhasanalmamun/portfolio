'use client'

import { useState } from 'react'

import ProjectPageSidebarSection from '@/sections/projects-page/project-page-sidebar-section'
import ProjectPageMainSection from '@/sections/projects-page/project-page-main-section'
import { ProjectFilter } from '@/types/global'

export default function Page() {
  const [activeProjectFilter, setActiveProjectFilter] = useState<ProjectFilter>('all')

  return (
    <div className="lg:flex lg:h-full">
      <div className="h-full border-theme-stroke lg:w-[289px] lg:border-r">
        <ProjectPageSidebarSection
          activeProjectFilter={activeProjectFilter}
          setActiveProjectFilter={setActiveProjectFilter}
        />
      </div>

      <div className="flex-1">
        <ProjectPageMainSection activeProjectFilter={activeProjectFilter} />
      </div>
    </div>
  )
}
