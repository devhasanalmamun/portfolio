import { IconCall, IconGmail, IconArrowDownFilled } from '@/components/icons'
import IconLink from '@/components/icons/icon-link'
import Link from 'next/link'

const socialLinks = [
  { href: 'https://www.linkedin.com/in/nullishcoalesce/', label: 'LinkedIn' },
  { href: 'https://www.facebook.com/optionalchaining/', label: 'Facebook' },
  { href: 'https://www.instagram.com/yourhasan1/', label: 'Instagram' },
]

export default function ContactPageSidebarSection() {
  return (
    <>
      <div>
        <p className="flex items-center gap-3 px-6 py-3 text-theme-heading-foreground">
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
          <Link
            href="https://wa.me/8801903098148"
            className="flex items-center gap-2"
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconCall className="h-5 w-5" /> WhatsApp
          </Link>
        </div>
      </div>

      <div>
        <p className="flex items-center gap-3 px-6 py-4 text-theme-heading-foreground">
          <IconArrowDownFilled className="mt-1" />
          find-me-also-in
        </p>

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
      </div>
    </>
  )
}
