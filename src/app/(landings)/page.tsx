import localFont from 'next/font/local'

import HasanOsDesktop from '@/sections/hasan-os/hasan-os-desktop'
import HasanOsMobile from '@/sections/hasan-os/hasan-os-mobile'
import { OsProvider } from '@/sections/hasan-os/os-context'
import { CONTACT } from '@/sections/hasan-os/os-data'
import { wallpaperBootScript } from '@/sections/hasan-os/wallpapers'
import { SITE } from '@/lib/site'
import { cn } from '@/lib/utils'

// Self-hosted so builds don't depend on reaching Google Fonts (a failed fetch there breaks the whole build).
const bricolage = localFont({
  src: '../../fonts/bricolage-grotesque-latin.woff2',
  weight: '500 800',
  variable: '--font-bricolage',
})
const caveat = localFont({ src: '../../fonts/caveat-latin.woff2', weight: '600', variable: '--font-caveat' })

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SITE.name,
  url: SITE.url,
  image: `${SITE.url}${SITE.ogImage}`,
  jobTitle: 'Full-Stack Developer',
  description: SITE.description,
  email: `mailto:${CONTACT.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
  sameAs: [CONTACT.github, CONTACT.linkedin],
  knowsAbout: [
    'React',
    'Next.js',
    'TypeScript',
    'Laravel',
    'Inertia.js',
    'Retrieval-augmented generation',
    'AI chatbot integration',
    'Kotlin',
    'Jetpack Compose',
    'Android development',
  ],
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'Bangladesh University of Business and Technology' },
    { '@type': 'EducationalOrganization', name: 'Saic Institute of Management and Technology' },
  ],
}

export default function Home() {
  return (
    <main className={cn(bricolage.variable, caveat.variable, 'flex-1 bg-os-wall text-os-fg select-none')}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c') }}
      />
      <script dangerouslySetInnerHTML={{ __html: wallpaperBootScript }} />
      <OsProvider>
        <HasanOsDesktop />
        <HasanOsMobile />
      </OsProvider>
    </main>
  )
}
