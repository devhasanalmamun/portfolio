'use client'

import { usePathname } from 'next/navigation'
import { MenuIcon, X } from 'lucide-react'
import * as React from 'react'
import Link from 'next/link'

import { Drawer, DrawerClose, DrawerContent, DrawerTrigger } from '@/components/ui/drawer'
import { DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { cn, isRouteActive } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const pages = [
  { href: '/', name: '_hello', exact: true },
  { href: '/about-me', name: '_about-me' },
  { href: '/projects', name: '_projects' },
]

export default function AppNavbar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = React.useState(false)

  return (
    <nav className="flex items-center justify-between border-b border-theme-stroke">
      <div className="flex items-center">
        <Link href="/" className="w-fit border-r border-theme-stroke px-6 py-3.5 lg:w-72 lg:border-r-0 lg:py-0">
          Hasan Al Mamun
        </Link>

        {/* Desktop Navbar */}
        <ul className="hidden items-center lg:flex">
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
          'hidden items-center gap-2.5 border-l border-theme-stroke p-4 transition-colors duration-300 hover:border-l-primary hover:text-theme-heading-foreground lg:flex',
          isRouteActive(pathname, '/contact-me', true) && 'border-l-primary text-theme-heading-foreground',
        )}
      >
        _contact-me
      </Link>

      {/* Mobile Navbar */}
      <div className="flex items-center border-l border-theme-stroke lg:hidden">
        <Drawer
          open={mobileOpen}
          onOpenChange={(open) => {
            setMobileOpen(open)
            if (open && document.activeElement instanceof HTMLElement) document.activeElement.blur()
          }}
          direction="right"
        >
          <DrawerTrigger asChild>
            <Button type="button" variant="ghost" className="cursor-pointer rounded-none border-0 p-4.5 outline-0">
              <MenuIcon className="size-4" />
            </Button>
          </DrawerTrigger>

          <DrawerContent>
            <div className="flex items-center justify-between border-b border-theme-stroke px-6 py-3.5">
              <DialogTitle className="font-medium text-theme-heading-foreground/90">
                <Link href="/">Hasan Al Mamun</Link>
              </DialogTitle>

              <DrawerClose asChild>
                <Button type="button" variant="ghost" className="rounded-none border-0 p-3">
                  <X className="size-4" />
                </Button>
              </DrawerClose>
            </div>

            <div className="p-6">
              <DialogDescription># navigate:</DialogDescription>
              <ul className="mt-6 divide-y divide-theme-stroke">
                {pages.map((page) => (
                  <li key={page.href}>
                    <Link
                      href={page.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'block w-full px-2 py-4 text-left transition-colors hover:text-theme-heading-foreground/70',
                        isRouteActive(pathname, page.href, page.exact) && 'text-theme-heading-foreground/90',
                      )}
                    >
                      {page.name}
                    </Link>
                  </li>
                ))}
                <li className="pt-2">
                  <Link
                    href="/contact-me"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'block w-full px-2 py-4 text-left transition-colors hover:text-theme-heading-foreground/70',
                      isRouteActive(pathname, '/contact-me', true) && 'text-theme-heading-foreground/90',
                    )}
                  >
                    _contact-me
                  </Link>
                </li>
              </ul>
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </nav>
  )
}
