'use client'

import { GalleryThumbnailsIcon, PhoneIcon, UserIcon } from 'lucide-react'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import { cn } from '@/lib/utils'

const navLinksLeftSide = [
  { href: '/portfolio', label: 'Portfolio', icon: GalleryThumbnailsIcon },
  { href: '/about-me', label: 'About me', icon: UserIcon },
]

const navLinksRightSide = [{ href: '/contact-me', label: 'Contact me', icon: PhoneIcon }]

export default function AppNavbar() {
  const pathname = usePathname()

  return (
    <section className="font-poppoins shadow-md">
      <nav className="mx-auto flex min-w-2xl items-center justify-between rounded-2xl border border-gray-200 bg-white p-4 text-slate-800">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/assets/images/logo-hasan.png"
            alt="logo"
            loading="lazy"
            width={100}
            height={100}
            className="w-20 cursor-pointer"
          />
        </Link>

        <ul className="flex gap-4">
          {navLinksLeftSide.map((link) => (
            <li
              key={link.label}
              className={cn(
                'flex items-center gap-1 font-medium transition-all duration-150 hover:scale-[1.05]',
                pathname === link.href && 'scale-[1.05] font-semibold',
              )}
            >
              {React.createElement(link.icon, { className: 'text-primary w-4 h-4' })}
              <Link href={link.href} className="text-gray-900">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  )
}
