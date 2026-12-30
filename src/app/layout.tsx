import type { Metadata, Viewport } from 'next'

import '@/app/globals.css'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s · ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  openGraph: {
    title: SITE.title,
    description: SITE.description,
    url: '/',
    siteName: SITE.name,
    locale: 'en_US',
    type: 'profile',
    firstName: 'Hasan',
    lastName: 'Al Mamun',
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: 'Hasan Al Mamun — hasan-os portfolio desktop' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE.title,
    description: SITE.description,
    images: [SITE.ogImage],
  },
}

export const viewport: Viewport = {
  themeColor: SITE.themeColor,
}

interface IProps {
  children: React.ReactNode
}

export default function RootLayout(props: IProps) {
  return (
    // The wallpaper boot script sets a CSS variable on <html> before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <body className="font-quicksand flex h-[100vh] flex-col bg-gray-50">{props.children}</body>
    </html>
  )
}
