import { cn } from '@/lib/utils'
import Link from 'next/link'

const pages = [
  { href: '/', name: '_hello' },
  { href: '/about', name: '_about-me' },
  { href: '/projects', name: '_projects' },
]

export default function AppNavbar() {
  return (
    <nav className="flex items-center justify-between border-b border-theme-stroke">
      <div className="flex items-center">
        <Link href="/" className="w-72 px-6">
          Hasan Al Mamun
        </Link>
        <ul className="flex items-center">
          {pages.map((page, index) => (
            <li
              key={index}
              className={cn(
                'cursor-pointer border-l border-theme-stroke p-4 transition-colors duration-300 hover:border-l-primary hover:text-theme-heading-foreground',
                pages.length - 1 === index && 'border-r',
              )}
            >
              <Link href={page.href}>{page.name}</Link>
            </li>
          ))}
        </ul>
      </div>

      <Link
        href="/contact"
        className="flex items-center gap-2.5 border-l border-theme-stroke p-4 transition-colors duration-300 hover:border-l-primary hover:text-theme-heading-foreground"
      >
        _contact-me
      </Link>
    </nav>
  )
}
