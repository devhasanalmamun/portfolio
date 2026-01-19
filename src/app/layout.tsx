import type { Metadata } from 'next'

import './globals.css'

export const metadata: Metadata = {
  title: 'Hasan Al Mamun',
  description: 'Portfolio of Hasan Al Mamun. A Full Stack Next Generation Developer',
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
