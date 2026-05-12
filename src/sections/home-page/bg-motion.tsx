'use client'

import { motion } from 'framer-motion'

import { generateRandomKeyframes } from '@/lib/utils'

export default function BgMotion() {
  const firstBgX = generateRandomKeyframes()
  const firstBgY = generateRandomKeyframes()
  const secondBgX = generateRandomKeyframes()
  const secondBgY = generateRandomKeyframes()

  return (
    <>
      {/* Ambient dot grid — anchors the scene without competing with content */}
      <div className="bg-dotgrid pointer-events-none absolute inset-0 -z-20 opacity-60" />

      {/* Top-right vignette to add depth */}
      <div
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          background:
            'radial-gradient(60% 50% at 80% 10%, rgba(0,229,255,0.07), transparent 60%), radial-gradient(50% 40% at 10% 90%, rgba(196,181,253,0.05), transparent 60%)',
        }}
      />

      {/* Electric cyan orb — primary accent */}
      <motion.div
        className="absolute top-[42%] left-[30%] -z-10 h-60 w-44 -translate-x-1/2 -translate-y-1/2 -rotate-12 blur-[80px] xl:left-[64%] xl:h-96 xl:w-72 2xl:h-[26rem] 2xl:w-80"
        animate={{ x: firstBgX, y: firstBgY }}
        transition={{ duration: 22, repeat: Infinity, repeatType: 'loop', ease: 'easeInOut' }}
      >
        <div className="h-full w-full rounded-full bg-[#00e5ff]/12 xl:bg-[#00e5ff]/18" />
      </motion.div>

      {/* Violet orb — supporting accent */}
      <motion.div
        className="absolute top-[55%] left-[20%] -z-10 h-44 w-36 -translate-x-1/2 -translate-y-1/2 rotate-12 blur-[80px] xl:left-[82%] xl:h-80 xl:w-64 2xl:h-[26rem] 2xl:w-80"
        animate={{ x: secondBgX, y: secondBgY }}
        transition={{ duration: 28, repeat: Infinity, repeatType: 'loop', ease: 'easeInOut' }}
      >
        <div className="h-full w-full rounded-full bg-[#c4b5fd]/12 xl:bg-[#c4b5fd]/20" />
      </motion.div>
    </>
  )
}
