import type { Metadata } from 'next'

import '@/app/globals.css'

export const metadata: Metadata = {
  title: 'Hasan Al Mamun',
  description: 'Portfolio of Hasan Al Mamun. A Full Stack Next Generation Developer Specialized in Front-end',
  metadataBase: new URL('https://hasan-codes.vercel.app/'),

  openGraph: {
    title: 'Hasan Al Mamun',
    description: 'Portfolio of Hasan Al Mamun. A Full Stack Next Generation Developer Specialized in Front-end',
    url: 'https://hasan-codes.vercel.app/',
    siteName: 'Hasan Al Mamun',
    images: [
      {
        url: '/assets/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Hasan Al Mamun – Full Stack Developer',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hasan Al Mamun',
    description: 'Portfolio of Hasan Al Mamun. A Full Stack Next Generation Developer Specialized in Front-end',
    images: ['/assets/images/og-image.jpg'],
  },
}

interface IProps {
  children: React.ReactNode
}

export default function RootLayout(props: IProps) {
  return (
    <html lang="en">
      <body className="font-quicksand flex h-[100vh] flex-col bg-gray-50">{props.children}</body>
    </html>
  )
}
