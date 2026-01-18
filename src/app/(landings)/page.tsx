'use client'

import { motion } from 'framer-motion'

import HomeHeroSection from '@/sections/home-page/home-hero-section'
import { generateRandomKeyframes } from '@/lib/utils'



export default function Home() {
  // Generate unique keyframe sequences for each background
  const firstBgX = generateRandomKeyframes()
  const firstBgY = generateRandomKeyframes()
  const secondBgX = generateRandomKeyframes()
  const secondBgY = generateRandomKeyframes()

  return (
    <div className="h-full overflow-x-hidden overflow-y-auto">
      <section className="mx-auto h-full max-w-7xl px-4">
        <HomeHeroSection />
      </section>
      
      <motion.div
        className="absolute top-[42%] left-[64%] -z-10 h-113 w-80.5 -translate-x-1/2 -translate-y-1/2 -rotate-40 blur-[60px]"
        animate={{x: firstBgX, y: firstBgY }}
        transition={{ duration: 20, repeat: Infinity, repeatType: 'loop', ease: 'easeInOut' }}
      >
        <div className="h-full w-full rounded-2xl bg-[#00D5BE]/40" />
      </motion.div>

      <motion.div
        className="absolute top-[55%] left-[82%] -z-10 h-113 w-80.5 -translate-x-1/2 -translate-y-1/2 rotate-22 blur-[60px]"
        animate={{x: secondBgX, y: secondBgY }}
        transition={{ duration: 25, repeat: Infinity, repeatType: 'loop', ease: 'easeInOut' }}
      >
        <div className="h-full w-full rounded-2xl bg-indigo-500/40" />
      </motion.div>
    </div>
  )
}
