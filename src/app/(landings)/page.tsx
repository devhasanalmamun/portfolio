import HomeHeroSection from '@/sections/home-page/home-hero-section'

export default function Home() {
  return (
    <>
      <section className="mx-auto h-full max-w-7xl px-4">
        <HomeHeroSection />
      </section>

      {/* Gradient Background */}
      <div className="absolute top-[42%] left-[64%] -z-10 h-113 w-80.5 -translate-x-1/2 -translate-y-1/2 -rotate-40 blur-[60px]">
        <div className="h-full w-full rounded-2xl bg-[#00D5BE]/40" />
      </div>

      <div className="tate-40 absolute top-[55%] left-[82%] -z-10 h-113 w-80.5 -translate-x-1/2 -translate-y-1/2 rotate-22 blur-[60px]">
        <div className="h-full w-full rounded-2xl bg-indigo-500/40" />
      </div>
    </>
  )
}
