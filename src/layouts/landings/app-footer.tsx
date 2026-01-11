import { createElement } from 'react'
import Link from 'next/link'

import { IconLinkedin, IconFacebook, IconGithub, IconCall } from '@/components/icons'
import { cn } from '@/lib/utils'

const socialLinks = [
  { href: 'https://www.linkedin.com/in/nullishcoalesce/', icon: IconLinkedin },
  { href: 'https://www.facebook.com/optionalchaining/', icon: IconFacebook },
  { href: 'https://wa.me/8801903098148', icon: IconCall },
]

export default function AppFooter() {
  return (
    <footer className="flex items-center justify-between border-t border-theme-stroke">
      <div className="flex items-center">
        <p className="px-6">find me in :</p>
        <ul className="flex items-center">
          {socialLinks.map((link, index) => (
            <li
              key={index}
              className={cn('border-l border-theme-stroke p-4', socialLinks.length - 1 === index && 'border-r')}
            >
              <Link href={link.href} target="_blank">
                {createElement(link.icon, { className: 'text-primary w-4 h-4' })}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <Link
        className="flex items-center gap-2.5 border-l border-theme-stroke p-4"
        href="https://github.com/devhasanalmamun"
        target="_blank"
      >
        @dev.hasanalmamun
        {createElement(IconGithub, { className: 'text-primary w-4 h-4' })}
      </Link>
    </footer>
  )
}
