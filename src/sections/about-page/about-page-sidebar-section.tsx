import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { IconCall, IconGmail, IconArrowDownFilled, IconArrowRight, IconMarkdownFilled } from '@/components/icons'
import { IconFolderFilled } from '@/components/icons'

export default function AboutPageSidebarSection() {
  return (
    <>
      <div>
        <p className="flex items-center gap-3 px-6 py-4 text-theme-heading-foreground">
          <IconArrowDownFilled className="mt-1" />
          personal-info
        </p>

        <div className="space-y-2 border-y border-theme-stroke px-6 py-4">
          <div className="flex items-center gap-4">
            <IconArrowRight className="mb-0.5" />
            <div className="flex items-center gap-2">
              <IconFolderFilled className="mb-0.5 text-rose-400" /> <span>bio</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <IconArrowRight className="mb-0.5" />
            <div className="flex items-center gap-2">
              <IconFolderFilled className="mb-0.5 text-teal-400" /> <span>interests</span>
            </div>
          </div>

          <Accordion type="single" collapsible>
            <AccordionItem value="high-school">
              <AccordionTrigger className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <IconFolderFilled className="mb-0.5 text-indigo-500" />
                  <span>educations</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="mt-2 ml-10">
                <p className="flex items-center gap-2">
                  <IconMarkdownFilled className="mb-0.5" /> high-school
                </p>
                <p className="flex items-center gap-2">
                  <IconMarkdownFilled className="mb-0.5" /> university
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      <div>
        <p className="flex items-center gap-3 px-6 py-4 text-theme-heading-foreground">
          <IconArrowDownFilled className="mt-1" />
          contacts
        </p>

        <div className="space-y-2 border-y border-theme-stroke px-6 py-4">
          <a
            href="mailto:dev.hasanalmamun@gmail.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2"
          >
            <IconGmail className="h-4 w-5" /> dev.hasanalmamun@
          </a>
          <a href="tel:+8801903098148" className="flex items-center gap-2" target="_blank" rel="noopener noreferrer">
            <IconCall className="h-5 w-5" /> +8801903098148
          </a>
        </div>
      </div>
    </>
  )
}
