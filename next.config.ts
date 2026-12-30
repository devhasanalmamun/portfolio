import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // The old IDE-style pages were folded into the hasan-os home page.
  async redirects() {
    return ['/about-me', '/projects', '/contact-me'].map((source) => ({ source, destination: '/', permanent: true }))
  },
}

export default nextConfig
