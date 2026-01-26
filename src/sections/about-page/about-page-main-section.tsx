'use client'

import AboutPageEducationUniversity from '@/sections/about-page/about-page-education-university'
import AboutPageEducationDiploma from '@/sections/about-page/about-page-education-diploma'
import AboutPageInterestsSection from '@/sections/about-page/about-page-interests-section'
import AboutPageCodeSnippet from '@/sections/about-page/about-page-code-snippet'
import AboutPageBioSection from '@/sections/about-page/about-page-bio-section'
import { cn, mapInfoSectionToTitle } from '@/lib/utils'
import { PersonalInfoSection } from '@/types/global'

interface IProps {
  activePersonalInfoSection: PersonalInfoSection
}

export default function AboutPageMainSection(props: IProps) {
  const { title, color, icon } = mapInfoSectionToTitle(props.activePersonalInfoSection)
  return (
    <>
      <div className="col-span-7 border-r border-theme-stroke">
        <div className="flex items-center gap-3 border-b border-theme-stroke px-4 py-3">
          <span className="text-theme-heading-foreground">{icon}</span>
          <span className="font-semibold text-theme-heading-foreground">{title}</span>
          <div className={cn('h-0.5 w-12', color)}></div>
        </div>

        <div className="space-y-10 px-6 py-6">
          {props.activePersonalInfoSection === 'bio' && <AboutPageBioSection />}
          {props.activePersonalInfoSection === 'interests' && <AboutPageInterestsSection />}
          {props.activePersonalInfoSection === 'university' && <AboutPageEducationUniversity />}
          {props.activePersonalInfoSection === 'diploma' && <AboutPageEducationDiploma />}
        </div>
      </div>

      {/* Right panel intentionally empty */}
      <div className="col-span-5 border-l border-theme-stroke">
        <AboutPageCodeSnippet />
      </div>
    </>
  )
}
