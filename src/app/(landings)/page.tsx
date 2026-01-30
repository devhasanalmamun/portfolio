import HomeHeroSection from '@/sections/home-page/home-hero-section'
import { getLeaderboard } from '@/services/service-leaderboard'
import BgMotion from '@/sections/home-page/bg-motion'

// Force dynamic rendering and disable caching for realtime data
export const dynamic = 'force-dynamic'
export const revalidate = 0

const PAGE_SIZE = 10
const PAGE_SIZE_PLUS_ONE = PAGE_SIZE + 1

export default async function Home() {
  const snakeGameKey = 'snake_game'

  const [top5, firstPagePlusOne] = await Promise.all([
    getLeaderboard(snakeGameKey, { limit: 5 }),
    getLeaderboard(snakeGameKey, { limit: PAGE_SIZE_PLUS_ONE }),
  ])

  return (
    <div className="h-full overflow-hidden">
      <section className="mx-auto h-full max-w-7xl px-4">
        <HomeHeroSection
          gameKey={snakeGameKey}
          initalTop5={top5}
          initialLeaderboard={firstPagePlusOne.slice(0, PAGE_SIZE)}
          initialHasMore={firstPagePlusOne.length > PAGE_SIZE}
        />
      </section>

      <div>
        <BgMotion />
      </div>
    </div>
  )
}
