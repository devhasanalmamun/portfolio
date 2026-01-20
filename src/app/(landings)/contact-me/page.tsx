import ContactPageSidebarSection from '@/sections/contact-page/contact-page-sidebar-section'
import ContactPageMainSection from '@/sections/contact-page/contact-page-main-section'

export default function Contact() {
  return (
    <div className="flex h-full">
      <div className="h-full w-[289px] border-r border-theme-stroke">
        <ContactPageSidebarSection />
      </div>

      <div className="grid flex-1 grid-cols-12 gap-4">
        <ContactPageMainSection />
      </div>
    </div>
  )
}
