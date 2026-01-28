'use client'

import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import { useEffect, useState } from 'react'

interface TypewriterProps {
  sequences: string[]
  baseText?: string
  className?: string
}

export default function Typewriter({ sequences, baseText = "I'm a ", className = '' }: TypewriterProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)
  const count = useMotionValue(0)
  const rounded = useTransform(count, (latest) => Math.round(latest))
  const displayText = useTransform(rounded, (latest) => {
    return sequences[currentIndex].slice(0, latest)
  })

  useEffect(() => {
    const currentSequence = sequences[currentIndex]

    if (!isDeleting) {
      // Typing animation
      const controls = animate(count, currentSequence.length, {
        type: 'tween',
        duration: currentSequence.length * 0.08, // Adjust typing speed here
        ease: 'linear',
        onComplete: () => {
          // Wait before starting to delete
          setTimeout(() => setIsDeleting(true), 1500)
        },
      })
      return controls.stop
    } else {
      // Deleting animation
      const controls = animate(count, 0, {
        type: 'tween',
        duration: currentSequence.length * 0.05, // Faster deletion
        ease: 'linear',
        onComplete: () => {
          setIsDeleting(false)
          setCurrentIndex((prev) => (prev + 1) % sequences.length)
        },
      })
      return controls.stop
    }
  }, [currentIndex, isDeleting, sequences, count])

  return (
    <span className={className}>
      {baseText}
      <motion.span>{displayText}</motion.span>
      <motion.span
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse' }}
        className="inline-block -tracking-tighter"
      >
        |
      </motion.span>
    </span>
  )
}
