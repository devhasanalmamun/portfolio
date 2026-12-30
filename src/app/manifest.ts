import type { MetadataRoute } from 'next'

import { SITE } from '@/lib/site'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.title,
    short_name: 'Hasan',
    description: SITE.description,
    start_url: '/',
    display: 'standalone',
    theme_color: SITE.themeColor,
    background_color: SITE.themeColor,
    icons: [
      { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
