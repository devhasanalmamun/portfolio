import { createElement } from 'react'
import Link from 'next/link'

import { IconLinkedin, IconFacebook, IconGithub, IconCall } from '@/components/icons'
import { cn } from '@/lib/utils'

const socialLinks = [
  { href: 'https://www.linkedin.com/in/nullishcoalesce/', icon: IconLinkedin, iconLabel: 'LinkedIn' },
  { href: 'https://www.facebook.com/optionalchaining/', icon: IconFacebook, iconLabel: 'Facebook' },
  { href: 'https://wa.me/8801903098148', icon: IconCall, iconLabel: 'WhatsApp' },
]

export default function AppFooter() {
  return (
    <footer className="flex items-center justify-between border-t border-theme-stroke">
      <div className="flex w-full items-center sm:w-fit">
        <p className="px-4 lg:px-6">find me in :</p>
        <ul className="ml-auto flex items-center">
          {socialLinks.map((link, index) => (
            <li
              key={index}
              className={cn('border-l border-theme-stroke p-3 sm:p-4', socialLinks.length - 1 === index && 'border-r')}
            >
              <Link href={link.href} target="_blank">
                {createElement(link.icon, {
                  className: cn('text-primarysize-4', link.iconLabel === 'WhatsApp' && 'size-5.5'),
                })}
              </Link>
            </li>
          ))}

          <Link
            className="ml-auto flex items-center gap-2.5 border-r border-theme-stroke p-3 sm:hidden sm:border-l sm:p-4"
            href="https://github.com/devhasanalmamun"
            target="_blank"
          >
            <span className="hidden lg:block">@dev.hasanalmamun</span>
            {createElement(IconGithub, { className: 'text-primary size-4' })}
          </Link>
        </ul>
      </div>

      <Link
        className="hidden items-center gap-2.5 border-l border-theme-stroke p-4 sm:flex"
        href="https://github.com/devhasanalmamun"
        target="_blank"
      >
        <span className="hidden lg:block">@dev.hasanalmamun</span>
        {createElement(IconGithub, { className: 'text-primary size-4' })}
      </Link>
    </footer>
  )
}
