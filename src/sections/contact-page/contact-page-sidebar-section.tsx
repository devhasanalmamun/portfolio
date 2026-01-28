'use client'

import { useState } from 'react'
import Link from 'next/link'

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { IconCall, IconGmail, IconArrowDownFilled } from '@/components/icons'
import IconLink from '@/components/icons/icon-link'
import { cn } from '@/lib/utils'

const socialLinks = [
  { href: 'https://www.linkedin.com/in/nullishcoalesce/', label: 'LinkedIn' },
  { href: 'https://www.facebook.com/optionalchaining/', label: 'Facebook' },
  { href: 'https://www.instagram.com/yourhasan1/', label: 'Instagram' },
]

export default function ContactPageSidebarSection() {
  const [activeAccordion, setActiveAccordion] = useState<'contacts' | 'find-me-also-in'>('contacts')
  return (
    <>
      <div>
        <Accordion
          type="single"
          collapsible
          className={cn(activeAccordion !== 'contacts' && 'border-b border-theme-stroke')}
          defaultValue="contacts"
          onValueChange={(value) => setActiveAccordion(value as 'contacts' | 'find-me-also-in')}
        >
          <AccordionItem value="contacts" className="border-b border-theme-stroke">
            <AccordionTrigger className="px-6 py-3 data-[state=open]:[&_svg]:rotate-360" hasIcon={false}>
              <p className="flex items-center gap-3 text-theme-heading-foreground">
                <IconArrowDownFilled className="mt-1 rotate-270 transition-transform duration-300" />
                contacts
              </p>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 border-y border-theme-stroke px-6 py-4">
                <a
                  href="mailto:dev.hasanalmamun@gmail.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2"
                >
                  <IconGmail className="h-4 w-5" /> dev.hasanalmamun@
                </a>
                <Link
                  href="https://wa.me/8801903098148"
                  className="flex items-center gap-2"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IconCall className="h-5 w-5" /> WhatsApp
                </Link>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      <div>
        <Accordion
          type="single"
          collapsible
          className={cn(activeAccordion !== 'find-me-also-in' && 'border-b border-theme-stroke')}
          defaultValue="find-me-also-in"
          onValueChange={(value) => setActiveAccordion(value as 'contacts' | 'find-me-also-in')}
        >
          <AccordionItem value="find-me-also-in">
            <AccordionTrigger className="px-6 py-4 data-[state=open]:[&_svg]:rotate-360" hasIcon={false}>
              <p className="flex items-center gap-3 text-theme-heading-foreground">
                <IconArrowDownFilled className="mt-1 rotate-270 transition-transform duration-300" />
                find-me-also-in
              </p>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 border-t border-theme-stroke px-6 py-4">
                {socialLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 hover:text-theme-heading-foreground"
                  >
                    <IconLink className="h-4 w-5" /> {link.label}
                  </a>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </>
  )
}
