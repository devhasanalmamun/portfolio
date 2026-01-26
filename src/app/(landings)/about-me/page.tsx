'use client'

import { useState } from 'react'

import AboutPageSidebarSection from '@/sections/about-page/about-page-sidebar-section'
import AboutPageMainSection from '@/sections/about-page/about-page-main-section'
import { PersonalInfoSection } from '@/types/global'

export default function Page() {
  const [activePersonalInfoSection, setActivePersonalInfoSection] = useState<PersonalInfoSection>('university')

  return (
    <div className="flex h-full">
      <div className="h-full w-[289px] border-r border-theme-stroke">
        <AboutPageSidebarSection
          activePersonalInfoSection={activePersonalInfoSection}
          setActivePersonalInfoSection={setActivePersonalInfoSection}
        />
      </div>

      <div className="grid flex-1 grid-cols-12 gap-4">
        <AboutPageMainSection activePersonalInfoSection={activePersonalInfoSection} />
      </div>
    </div>
  )
}
