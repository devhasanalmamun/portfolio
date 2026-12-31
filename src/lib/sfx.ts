export type SFX =
  | 'blast'
  | 'tick'
  | 'shoot'
  | 'hit'
  | 'pop'
  | 'power'
  | 'flip'
  | 'match'
  | 'miss'
  | 'jump'
  | 'coin'
  | 'bounce'
  | 'brick'
  | 'flag'

let audioContext: AudioContext | null = null

function getAudioContext() {
  if (!audioContext) audioContext = new AudioContext()
  return audioContext
}

// Creating the audio context blocks the main thread for ~80ms. Games call this while their title screen is
// showing, so the stall lands there instead of on the first frames of play; on start it just resumes the context.
export function warmUpAudio() {
  const ctx = getAudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
}

// Warm up once the page is idle and any open animation has finished. Returns a cancel function.
export function warmUpAudioWhenIdle(delay = 600) {
  if (audioContext) return () => {}
  let idle = 0
  const timer = window.setTimeout(() => {
    idle = window.requestIdleCallback?.(() => warmUpAudio(), { timeout: 2000 }) ?? window.setTimeout(warmUpAudio)
  }, delay)
  return () => {
    window.clearTimeout(timer)
    if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
    else window.clearTimeout(idle)
  }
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
    jump: ['square', 300, 640, 0.04, 0.12],
    coin: ['square', 990, 1480, 0.04, 0.09],
    bounce: ['triangle', 540, 500, 0.09, 0.05],
    brick: ['square', 720, 960, 0.035, 0.06],
    flag: ['triangle', 880, 660, 0.08, 0.07],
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
