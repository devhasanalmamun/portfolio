import AboutPageSidebarSection from '@/sections/about-page/about-page-sidebar-section'
import AboutPageMainSection from '@/sections/about-page/about-page-main-section'

export default function Page() {
  return (
    <div className="flex h-full">
      <div className="h-full w-[289px] border-r border-theme-stroke">
        <AboutPageSidebarSection />
      </div>

      <div className="grid flex-1 grid-cols-12 gap-4">
        <AboutPageMainSection />
      </div>
    </div>
  )
}
