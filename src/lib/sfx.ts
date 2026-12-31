type SFX = 'blast' | 'tick' | 'shoot' | 'hit' | 'pop' | 'power' | 'flip' | 'match' | 'miss'

let audioContext: AudioContext | null = null

function getAudioContext() {
  if (!audioContext) audioContext = new AudioContext()
  return audioContext
}

// Creating the audio context is slow (tens of ms). Doing it as a game starts keeps that stall off the first shot.
export function warmUpAudio() {
  const ctx = getAudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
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

  // Arcade sounds for the shooter and memory. Kept quiet: 'shoot' fires several times a second while Space is held.
  const tones: Record<Exclude<SFX, 'blast' | 'tick'>, [OscillatorType, number, number, number, number]> = {
    // type, start Hz, end Hz, peak gain, seconds
    shoot: ['square', 1100, 420, 0.035, 0.06],
    hit: ['square', 260, 180, 0.05, 0.05],
    pop: ['sawtooth', 220, 50, 0.12, 0.16],
    power: ['triangle', 440, 1320, 0.15, 0.22],
    flip: ['triangle', 520, 760, 0.07, 0.05],
    match: ['triangle', 660, 1320, 0.12, 0.14],
    miss: ['square', 210, 150, 0.04, 0.12],
  }
  const [wave, from, to, peak, length] = tones[type]
  oscillator.type = wave
  oscillator.frequency.setValueAtTime(from, now)
  oscillator.frequency.exponentialRampToValueAtTime(to, now + length)
  gainNode.gain.setValueAtTime(peak, now)
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + length)
  oscillator.start()
  oscillator.stop(now + length + 0.02)
}
