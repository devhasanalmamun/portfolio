import ContactPageCodeBlockSection from '@/sections/contact-page/contact-page-code-block-section'
import ContactPageSidebarSection from '@/sections/contact-page/contact-page-sidebar-section'
import ContactPageFormSection from '@/sections/contact-page/contact-page-form-section'

export default function Contact() {
  return (
    <div className="flex h-full">
      {/* Left Side */}
      <div className="h-full w-[289px] border-r border-theme-stroke">
        <ContactPageSidebarSection />
      </div>

      <div className="grid flex-1 grid-cols-12 gap-12">
        {/* Middle Side */}
        <div className="col-span-7 border-r border-theme-stroke">
          <ContactPageFormSection />
        </div>

        {/* Right Side */}
        <div className="col-span-5">
          <ContactPageCodeBlockSection />
        </div>
      </div>
    </div>
  )
}
