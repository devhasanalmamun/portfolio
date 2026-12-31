import type { SFX } from '@/lib/sfx'

// Shared plumbing for the canvas games: canvas setup, one requestAnimationFrame loop, and the
// idle → playing → paused → over state machine. Each game supplies only its own reset, update and render.

export type ArcadeState = 'idle' | 'playing' | 'paused' | 'over'

export interface IArcadeEvents {
  onScore: (score: number) => void
  onState: (state: ArcadeState) => void
  onGameOver: (score: number) => void
  onSound: (sound: SFX) => void
}

// What the React shell drives. Every canvas game returns one of these.
export interface IArcadeEngine {
  start: () => void
  pause: () => void
  resume: () => void
  // Returns true when the key belongs to the game, so the caller can stop the page from scrolling.
  key: (code: string, isDown: boolean) => boolean
  // Optional pointer control (mouse or touch), in field coordinates.
  pointer?: PointerHandler
  setAwake: (isAwake: boolean) => void
  releaseKeys: () => void
  getState: () => ArcadeState
  destroy: () => void
}

export type PointerPhase = 'down' | 'move' | 'up'
export type PointerHandler = (x: number, y: number, phase: PointerPhase) => void

export type CreateArcadeEngine = (canvas: HTMLCanvasElement, events: IArcadeEvents) => IArcadeEngine

const MAX_STEP = 1 / 30 // a long frame (tab switch, GC elsewhere) never teleports anything

export function setupCanvas(canvas: HTMLCanvasElement, width: number, height: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3)
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  // alpha:false lets the browser skip compositing the canvas against the page behind it.
  const ctx = canvas.getContext('2d', { alpha: false })!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.imageSmoothingEnabled = false
  // Positions snap to device pixels, not CSS pixels: on a 2x screen that halves the step, so motion is smooth,
  // and pixel art stays on the pixel grid so it never blurs or shimmers.
  const snap = (value: number) => Math.round(value * dpr) / dpr
  return { ctx, dpr, snap }
}

interface IGame<Action extends string> {
  keyMap: Record<string, Action>
  keys: Record<Action, boolean>
  events: IArcadeEvents
  reset: () => void
  update: (dt: number, state: ArcadeState) => void
  render: (state: ArcadeState) => void
  // Edge-triggered actions (jump, launch) that should fire once per press, not every frame the key is held.
  onPress?: (action: Action) => void
  pointer?: PointerHandler
}

export function createArcadeLoop<Action extends string>(game: IGame<Action>) {
  let state: ArcadeState = 'idle'
  let frame = 0
  let last = 0

  function setState(next: ArcadeState) {
    if (state === next) return
    state = next
    game.events.onState(next)
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const dt = Math.min((now - last) / 1000, MAX_STEP)
    last = now
    game.update(dt, state)
    game.render(state)
  }

  function run() {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  function halt() {
    cancelAnimationFrame(frame)
    frame = 0
  }

  function releaseKeys() {
    for (const action of Object.keys(game.keys) as Action[]) game.keys[action] = false
  }

  const engine: IArcadeEngine & { over: () => void } = {
    start() {
      game.reset()
      releaseKeys()
      setState('playing')
      run()
    },
    // Paused means fully stopped: no frames are drawn, so a paused game costs nothing.
    pause() {
      if (state !== 'playing') return
      releaseKeys()
      setState('paused')
      game.render(state)
      halt()
    },
    resume() {
      if (state !== 'paused') return
      setState('playing')
      run()
    },
    key(code, isDown) {
      const action = game.keyMap[code]
      if (!action) return false
      if (isDown && !game.keys[action]) game.onPress?.(action)
      game.keys[action] = isDown
      return true
    },
    // A lifted finger always gets through, so nothing stays held after a pause or game over.
    pointer: game.pointer && ((x, y, phase) => (state === 'playing' || phase === 'up') && game.pointer!(x, y, phase)),
    // Asleep when the window is minimized or another window has focus: a running game pauses, and the idle
    // animation stops drawing, so a games window left open in the background uses no CPU.
    setAwake(isAwake) {
      if (isAwake) {
        if (state !== 'paused') run()
        return
      }
      releaseKeys()
      if (state === 'playing') setState('paused')
      game.render(state)
      halt()
    },
    releaseKeys,
    getState: () => state,
    destroy: halt,
    // Called by the game when the run ends; the loop keeps drawing so effects can settle behind the overlay.
    over() {
      if (state !== 'playing') return
      releaseKeys()
      setState('over')
    },
  }

  run() // the idle animation behind the start screen
  return engine
}

// Particles as flat typed arrays: no objects at all, and a ring buffer so the oldest spark is recycled.
export function createParticles(max: number, pixel: number) {
  const px = new Float32Array(max)
  const py = new Float32Array(max)
  const pvx = new Float32Array(max)
  const pvy = new Float32Array(max)
  const plife = new Float32Array(max)
  const pmax = new Float32Array(max)
  const pcolor: string[] = new Array(max).fill('#fff')
  let next = 0

  return {
    burst(x: number, y: number, colors: readonly string[], count: number, speed: number, gravity = false) {
      for (let i = 0; i < count; i++) {
        const p = next
        next = (next + 1) % max
        const angle = Math.random() * Math.PI * 2
        const velocity = speed * (0.35 + Math.random() * 0.65)
        px[p] = x
        py[p] = y
        pvx[p] = Math.cos(angle) * velocity
        pvy[p] = Math.sin(angle) * velocity - (gravity ? speed * 0.6 : 0)
        pmax[p] = plife[p] = 0.35 + Math.random() * 0.45
        pcolor[p] = colors[i % colors.length]
      }
    },
    update(dt: number, gravity = 0) {
      for (let i = 0; i < max; i++) {
        if (plife[i] <= 0) continue
        plife[i] -= dt
        pvy[i] += gravity * dt
        px[i] += pvx[i] * dt
        py[i] += pvy[i] * dt
      }
    },
    render(ctx: CanvasRenderingContext2D, snap: (value: number) => number) {
      for (let i = 0; i < max; i++) {
        if (plife[i] <= 0) continue
        ctx.globalAlpha = plife[i] / pmax[i]
        ctx.fillStyle = pcolor[i]
        ctx.fillRect(snap(px[i]), snap(py[i]), pixel, pixel)
      }
      ctx.globalAlpha = 1
    },
    clear() {
      plife.fill(0)
    },
  }
}
