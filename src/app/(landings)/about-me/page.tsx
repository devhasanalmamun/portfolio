'use client'

import { useState } from 'react'

import AboutPageSidebarSection from '@/sections/about-page/about-page-sidebar-section'
import AboutPageMainSection from '@/sections/about-page/about-page-main-section'
import { PersonalInfoSection } from '@/types/global'

export default function Page() {
  const [activePersonalInfoSection, setActivePersonalInfoSection] = useState<PersonalInfoSection>('university')

  return (
    <div className="lg:flex lg:h-full">
      <div className="h-full border-theme-stroke lg:w-[289px] lg:border-r">
        <AboutPageSidebarSection
          activePersonalInfoSection={activePersonalInfoSection}
          setActivePersonalInfoSection={setActivePersonalInfoSection}
        />
      </div>

      <div className="grid flex-1 gap-4 lg:grid-cols-12">
        <AboutPageMainSection activePersonalInfoSection={activePersonalInfoSection} />
      </div>
    </div>
  )
}
