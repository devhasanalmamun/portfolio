import ContactPageSidebarSection from '@/sections/contact-page/contact-page-sidebar-section'
import ContactPageMainSection from '@/sections/contact-page/contact-page-main-section'

export default function Contact() {
  return (
    <div className="h-full md:flex">
      <div className="border-theme-stroke md:h-full md:w-[289px] md:border-r">
        <ContactPageSidebarSection />
      </div>

      <div className="grid flex-1 grid-cols-12 gap-4">
        <ContactPageMainSection />
      </div>
    </div>
  )
}
