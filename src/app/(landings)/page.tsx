import { Bricolage_Grotesque, Caveat } from 'next/font/google'

import HasanOsDesktop from '@/sections/hasan-os/hasan-os-desktop'
import HasanOsMobile from '@/sections/hasan-os/hasan-os-mobile'
import { OsProvider } from '@/sections/hasan-os/os-context'
import { cn } from '@/lib/utils'

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-bricolage',
})
const caveat = Caveat({ subsets: ['latin'], weight: ['600'], variable: '--font-caveat' })

export default function Home() {
  return (
    <main className={cn(bricolage.variable, caveat.variable, 'flex-1 bg-os-wall text-os-fg select-none')}>
      <OsProvider>
        <HasanOsDesktop />
        <HasanOsMobile />
      </OsProvider>
    </main>
  )
}
