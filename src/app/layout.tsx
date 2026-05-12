import type { Metadata } from 'next'

import '@/app/globals.css'
import CursorSnake from '@/components/cursor-snake'

export const metadata: Metadata = {
  title: 'Full Stack Laravel, Next.js, React and TypeScript Ninja',
  description: `I am a Frontend Engineer and Full Stack Developer specializing in React, Laravel, Next.js, and modern web technologies. I build scalable,  high-performance websites with a strong focus on clean UI`,
  metadataBase: new URL('https://hasan-codes.vercel.app/'),

  openGraph: {
    title: 'Full Stack Laravel, Next.js, React and TypeScript Ninja',
    description: `I am a Frontend Engineer and Full Stack Developer specializing in React, Laravel, Next.js, and modern web technologies. I build scalable,  high-performance websites with a strong focus on clean UI`,
    url: 'https://hasan-codes.vercel.app/',
    siteName: 'Hasan Al Mamun',
    images: [
      {
        url: '/assets/images/og-images/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Hasan Al Mamun – Full Stack Developer',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Full Stack Laravel, Next.js, React and TypeScript Ninja',
    description: `I am a Frontend Engineer and Full Stack Developer specializing in React, Laravel, Next.js, and modern web technologies. I build scalable,  high-performance websites with a strong focus on clean UI`,
    images: ['/assets/images/og-images/og-image.png'],
  },
}

interface IProps {
  children: React.ReactNode
}

export default function RootLayout(props: IProps) {
  return (
    <html lang="en">
      <body className="font-fira-code flex h-[100vh] flex-col bg-theme-background text-theme-foreground antialiased">
        <CursorSnake />
        {props.children}
      </body>
    </html>
  )
}
