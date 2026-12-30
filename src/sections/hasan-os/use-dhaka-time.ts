'use client'

import { useEffect, useState } from 'react'

function formatDhakaTime() {
  return new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit' })
}

// Starts as a placeholder so server and client render the same markup, then ticks on the client.
export function useDhakaTime() {
  const [time, setTime] = useState('--:--')

  useEffect(() => {
    setTime(formatDhakaTime())
    const interval = setInterval(() => setTime(formatDhakaTime()), 15000)

    return () => clearInterval(interval)
  }, [])

  return time
}
