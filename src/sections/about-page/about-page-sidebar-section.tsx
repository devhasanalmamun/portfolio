import { useState } from 'react'
import Link from 'next/link'

import { IconCall, IconGmail, IconArrowDownFilled, IconArrowRight, IconMarkdownFilled } from '@/components/icons'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { IconFolderFilled } from '@/components/icons'
import { PersonalInfoSection } from '@/types/global'
import { cn } from '@/lib/utils'

interface IProps {
  activePersonalInfoSection: PersonalInfoSection
  setActivePersonalInfoSection: (personalInfoSection: PersonalInfoSection) => void
}

export default function AboutPageSidebarSection(props: IProps) {
  const [activeAccordion, setActiveAccordion] = useState<'personal-info' | 'contacts'>('personal-info')
  const isEducations = props.activePersonalInfoSection === 'diploma' || props.activePersonalInfoSection === 'university'
  return (
    <>
      {/* Personal Info */}
      <Accordion
        type="single"
        collapsible
        className={cn(activeAccordion !== 'personal-info' && 'border-b border-theme-stroke')}
        defaultValue="personal-info"
        onValueChange={(value) => setActiveAccordion(value as 'personal-info' | 'contacts')}
      >
        <AccordionItem value="personal-info">
          <AccordionTrigger className="px-6 py-3 data-[state=open]:[&_svg]:rotate-360" hasIcon={false}>
            <p className="flex items-center gap-3 text-theme-heading-foreground">
              <IconArrowDownFilled className="mt-1 rotate-270 transition-transform duration-300" />
              personal-info
            </p>
          </AccordionTrigger>

          <AccordionContent className="space-y-2 border-y border-theme-stroke px-6 py-4">
            <div className="flex items-center gap-4">
              <IconArrowRight
                className={cn('mb-0.5', props.activePersonalInfoSection === 'bio' && 'text-theme-heading-foreground')}
              />
              <div
                className="flex cursor-pointer items-center gap-2"
                onClick={() => props.setActivePersonalInfoSection('bio')}
              >
                <IconFolderFilled className="mb-0.5 text-rose-400" />{' '}
                <span className={cn(props.activePersonalInfoSection === 'bio' && 'text-theme-heading-foreground')}>
                  bio
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <IconArrowRight
                className={cn(
                  'mb-0.5',
                  props.activePersonalInfoSection === 'interests' && 'text-theme-heading-foreground',
                )}
              />
              <div
                className="flex cursor-pointer items-center gap-2"
                onClick={() => props.setActivePersonalInfoSection('interests')}
              >
                <IconFolderFilled className="mb-0.5 text-teal-400" />
                <span
                  className={cn(props.activePersonalInfoSection === 'interests' && 'text-theme-heading-foreground')}
                >
                  interests
                </span>
              </div>
            </div>

            <Accordion type="single" collapsible defaultValue="educations">
              <AccordionItem value="educations">
                <AccordionTrigger className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <IconFolderFilled className="mb-0.5 text-indigo-500" />
                    <span className={cn(isEducations && 'text-theme-heading-foreground')}>educations</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="mt-2 ml-10">
                  <p
                    className={cn(
                      'flex cursor-pointer items-center gap-2',
                      props.activePersonalInfoSection === 'diploma' && 'text-indigo-500',
                    )}
                    onClick={() => props.setActivePersonalInfoSection('diploma')}
                  >
                    <IconMarkdownFilled className="mb-0.5" /> diploma
                  </p>
                  <p
                    className={cn(
                      'flex cursor-pointer items-center gap-2',
                      props.activePersonalInfoSection === 'university' && 'text-indigo-500',
                    )}
                    onClick={() => props.setActivePersonalInfoSection('university')}
                  >
                    <IconMarkdownFilled className="mb-0.5" /> university
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Contacts */}
      <Accordion
        type="single"
        collapsible
        defaultValue="contacts"
        className={cn(activeAccordion !== 'contacts' && 'border-b border-theme-stroke')}
        onValueChange={(value) => setActiveAccordion(value as 'personal-info' | 'contacts')}
      >
        <AccordionItem value="contacts">
          <AccordionTrigger className="px-6 py-3 data-[state=open]:[&_svg]:rotate-360" hasIcon={false}>
            <p className="flex items-center gap-3 text-theme-heading-foreground">
              <IconArrowDownFilled className="mt-1 rotate-270 transition-transform duration-300" />
              contacts
            </p>
          </AccordionTrigger>
          <AccordionContent className="space-y-2 border-y border-theme-stroke px-6 py-4">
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
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </>
  )
}
