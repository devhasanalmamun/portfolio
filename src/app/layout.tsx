import type { Metadata } from 'next'

import '@/app/globals.css'

export const metadata: Metadata = {
  title: 'Full Stack Laravel, Next.js, React and TypeScript Ninja',
  description: `Hasan Al Mamun is a full-stack engineer building React, Next.js and Laravel web platforms, AI features with RAG, and native Android apps live on Google Play.`,
  metadataBase: new URL('https://hasan-codes.vercel.app/'),

  openGraph: {
    title: 'Full Stack Laravel, Next.js, React and TypeScript Ninja',
    description: `Hasan Al Mamun is a full-stack engineer building React, Next.js and Laravel web platforms, AI features with RAG, and native Android apps live on Google Play.`,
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
    description: `Hasan Al Mamun is a full-stack engineer building React, Next.js and Laravel web platforms, AI features with RAG, and native Android apps live on Google Play.`,
    images: ['/assets/images/og-images/og-image.png'],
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
