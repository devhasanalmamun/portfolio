type SFX = 'blast' | 'tick'

let audioContext: AudioContext | null = null

function getAudioContext() {
  if (!audioContext) audioContext = new AudioContext()
  return audioContext
}

export default function sfx(type: SFX) {
  const ctx = getAudioContext()

  if (ctx.state === 'suspended') ctx.resume()

  const oscillator = ctx.createOscillator()
  const gainNode = ctx.createGain()

  oscillator.connect(gainNode)
  gainNode.connect(ctx.destination)

  const now = ctx.currentTime

  if (type === 'blast') {
    oscillator.type = 'sawtooth'
    oscillator.frequency.setValueAtTime(320, now)
    oscillator.frequency.exponentialRampToValueAtTime(40, now + 0.25)

    gainNode.gain.setValueAtTime(0.4, now)
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.25)

    oscillator.start()
    oscillator.stop(now + 0.3)
    return
  }

  if (type === 'tick') {
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(900, now)
    oscillator.frequency.exponentialRampToValueAtTime(40, now + 0.09)

    gainNode.gain.setValueAtTime(0.001, now)
    gainNode.gain.exponentialRampToValueAtTime(0.25, now + 0.01)
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.08)

    oscillator.start()
    oscillator.stop(now + 0.09)
    return
  }
}
