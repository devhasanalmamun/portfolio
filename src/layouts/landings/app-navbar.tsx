'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'

import { cn, isRouteActive } from '@/lib/utils'

const pages = [
  { href: '/', name: '_hello', exact: true },
  { href: '/about-me', name: '_about-me' },
  { href: '/projects', name: '_projects' },
]

export default function AppNavbar() {
  const pathname = usePathname()

  return (
    <nav className="flex items-center justify-between border-b border-theme-stroke">
      <div className="flex items-center">
        <Link href="/" className="w-72 px-6">
          Hasan Al Mamun
        </Link>

        <ul className="flex items-center">
          {pages.map((page, index) => (
            <li key={index}>
              <Link
                className={cn(
                  'inline-block cursor-pointer border-l border-theme-stroke p-4 transition-colors duration-300 hover:border-l-primary hover:text-theme-heading-foreground',
                  pages.length - 1 === index && 'border-r',
                  isRouteActive(pathname, page.href, page.exact) && 'border-l-primary text-theme-heading-foreground',
                )}
                href={page.href}
              >
                {page.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <Link
        href="/contact-me"
        className={cn(
          'flex items-center gap-2.5 border-l border-theme-stroke p-4 transition-colors duration-300 hover:border-l-primary hover:text-theme-heading-foreground',
          isRouteActive(pathname, '/contact-me', true) && 'border-l-primary text-theme-heading-foreground',
        )}
      >
        _contact-me
      </Link>
    </nav>
  )
}
