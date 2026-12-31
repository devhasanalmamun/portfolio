import { createArcadeLoop, createParticles, IArcadeEvents, setupCanvas } from '@/components/games/arcade'
import { buildRunnerSprites } from '@/components/bug-runner/sprites'
import type { ISprite } from '@/components/games/pixel-sprites'

// Bug Runner: an endless runner. The world scrolls left, faster over time; jump the bugs and failing builds, duck the
// low flyers, grab coffee. Everything is pooled and pre-rendered, the same as the shooter.

export const FIELD_W = 300
export const FIELD_H = 390
const PIXEL = 3

const GROUND = 312 // y of the running surface
const PLAYER_X = 52
const GRAVITY = 1600
const JUMP_VELOCITY = -540
const JUMP_CUT = -220 // releasing jump early caps the rise here, for short hops
const FAST_FALL = 2600 // extra gravity while holding duck in the air
const START_SPEED = 160
const ACCELERATION = 5 // px/s gained every second
const MAX_SPEED = 380
const COFFEE_POINTS = 50
const IDLE_SPEED = 60

const COLORS = {
  bg: '#07111f',
  hud: '#e5e9f0',
  dim: '#607b96',
}

type ObstacleKind = 'bug' | 'block' | 'flyLow' | 'flyHigh'

interface IThing {
  active: boolean
  kind: ObstacleKind
  x: number // left edge
  y: number // top edge
  w: number
  h: number
}

// A layer pre-rendered once at device resolution; the loop only blits it.
function prerender(width: number, height: number, dpr: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  const ctx = canvas.getContext('2d')!
  ctx.scale(dpr, dpr)
  draw(ctx)
  return canvas
}

function skyline(ctx: CanvasRenderingContext2D, height: number, body: string, windows: string, tall: number) {
  let x = -4
  while (x < FIELD_W) {
    const w = 18 + Math.floor(Math.random() * 26)
    const h = 16 + Math.floor(Math.random() * tall)
    ctx.fillStyle = body
    ctx.fillRect(x, height - h, w, h)
    ctx.fillStyle = windows
    for (let wy = height - h + 5; wy < height - 4; wy += 7) {
      for (let wx = x + 4; wx < x + w - 4; wx += 6) if (Math.random() < 0.35) ctx.fillRect(wx, wy, 2, 2)
    }
    x += w + 2 + Math.floor(Math.random() * 6)
  }
}

export function createEngine(canvas: HTMLCanvasElement, events: IArcadeEvents) {
  const { ctx, dpr, snap } = setupCanvas(canvas, FIELD_W, FIELD_H)
  const sprites = buildRunnerSprites(PIXEL, dpr)
  const particles = createParticles(160, PIXEL)

  // --- pre-rendered scenery ----------------------------------------------------------------------------------------
  const sky = prerender(FIELD_W, GROUND, dpr, (c) => {
    c.fillStyle = COLORS.bg
    c.fillRect(0, 0, FIELD_W, GROUND)
    c.fillStyle = '#1e3a55'
    for (let i = 0; i < 26; i++) c.fillRect(Math.floor(Math.random() * FIELD_W), Math.floor(Math.random() * 170), 1, 1)
    c.fillStyle = '#607b96'
    for (let i = 0; i < 8; i++) c.fillRect(Math.floor(Math.random() * FIELD_W), Math.floor(Math.random() * 150), 1, 1)
    c.fillStyle = '#16293f'
    c.beginPath()
    c.arc(236, 64, 15, 0, Math.PI * 2)
    c.fill()
  })
  // Tiles are exactly one field wide, so two blits always cover the view.
  const far = prerender(FIELD_W, GROUND, dpr, (c) => skyline(c, GROUND, '#0b1a2b', '#15283d', 110))
  const near = prerender(FIELD_W, GROUND, dpr, (c) => skyline(c, GROUND, '#0f2236', '#22405e', 60))
  const ground = prerender(FIELD_W, FIELD_H - GROUND, dpr, (c) => {
    c.fillStyle = '#0a1726'
    c.fillRect(0, 0, FIELD_W, FIELD_H - GROUND)
    c.fillStyle = '#2a3d52'
    c.fillRect(0, 0, FIELD_W, 2)
    c.fillStyle = '#16283d'
    for (let row = 8; row < FIELD_H - GROUND; row += 9) {
      for (let x = Math.floor(Math.random() * 20); x < FIELD_W; x += 14 + Math.floor(Math.random() * 30)) {
        c.fillRect(x, row, 3 + Math.floor(Math.random() * 8), 2)
      }
    }
  })

  // --- state -------------------------------------------------------------------------------------------------------
  const obstacles: IThing[] = Array.from({ length: 12 }, () => ({
    active: false,
    kind: 'bug',
    x: 0,
    y: 0,
    w: 0,
    h: 0,
  }))
  const coffees = Array.from({ length: 6 }, () => ({ active: false, x: 0, y: 0 }))

  const keys = { jump: false, duck: false }
  const player = { y: GROUND, vy: 0, onGround: true, alive: true }

  let speed = IDLE_SPEED
  let elapsed = 0
  let distance = 0
  let score = 0
  let coffeeCount = 0
  let untilSpawn = 0
  let scroll = 0
  let clock = 0
  let shake = 0
  let dyingFor = 0

  let scoreText = 'SCORE 000000'
  let coffeeText = 'COFFEE 00'

  function setScore(next: number) {
    if (next === score) return
    score = next
    scoreText = `SCORE ${String(score).padStart(6, '0')}`
    events.onScore(score)
  }

  function free<T extends { active: boolean }>(list: T[]) {
    for (let i = 0; i < list.length; i++) if (!list[i].active) return list[i]
    return undefined
  }

  function addObstacle(kind: ObstacleKind, x: number) {
    const thing = free(obstacles)
    if (!thing) return 0
    const sprite = kind === 'bug' ? sprites.bugA : kind === 'block' ? sprites.block : sprites.flyA
    thing.active = true
    thing.kind = kind
    thing.w = sprite.w
    thing.h = sprite.h
    thing.x = x
    // Low flyers sit at head height (duck under them); high flyers sit just above a standing runner (don't jump).
    thing.y =
      kind === 'flyLow' ? GROUND - 24 - sprite.h : kind === 'flyHigh' ? GROUND - 40 - sprite.h : GROUND - sprite.h
    return sprite.w
  }

  // The next pattern, unlocked by time survived. Gaps scale with speed so every pattern can be cleared.
  function spawn() {
    const roll = Math.random()
    const x = FIELD_W + 4
    let width: number
    if (elapsed > 20 && roll < 0.22) width = addObstacle(Math.random() < 0.6 ? 'flyLow' : 'flyHigh', x)
    else if (elapsed > 8 && roll < 0.42) width = addObstacle('block', x)
    else if (elapsed > 14 && roll < 0.6) width = addObstacle('bug', x) + addObstacle('bug', x + sprites.bugA.w)
    else width = addObstacle('bug', x)

    const gap = speed * (0.85 + Math.random() * 0.8) + 50 + width
    untilSpawn = gap

    // Coffee floats mid-gap at jump height, so grabbing it is a choice.
    if (Math.random() < 0.35) {
      const cup = free(coffees)
      if (cup) {
        cup.active = true
        cup.x = x + gap / 2
        cup.y = GROUND - 58 - Math.random() * 30
      }
    }
  }

  function reset() {
    for (const thing of obstacles) thing.active = false
    for (const cup of coffees) cup.active = false
    particles.clear()
    player.y = GROUND
    player.vy = 0
    player.onGround = true
    player.alive = true
    speed = START_SPEED
    elapsed = 0
    distance = 0
    coffeeCount = 0
    coffeeText = 'COFFEE 00'
    untilSpawn = 120
    shake = 0
    dyingFor = 0
    score = -1
    setScore(0)
  }

  function playerBox() {
    const isDucking = keys.duck && player.onGround
    const sprite = isDucking ? sprites.duck : sprites.runA
    return { sprite, x: PLAYER_X + 4, y: player.y - sprite.h + 3, w: sprite.w - 8, h: sprite.h - 3 }
  }

  function crash() {
    player.alive = false
    dyingFor = 0.9
    shake = 0.3
    particles.burst(PLAYER_X + 13, player.y - 16, ['#fea55f', '#e99287', '#e5e9f0'], 40, 160, true)
    events.onSound('blast')
  }

  function update(dt: number, state: string) {
    clock += dt
    shake = Math.max(0, shake - dt)
    particles.update(dt, 500)

    if (state === 'idle') {
      scroll += IDLE_SPEED * dt
      return
    }
    if (state !== 'playing') return

    if (!player.alive) {
      dyingFor -= dt
      if (dyingFor <= 0) {
        arcade.over()
        events.onGameOver(score)
      }
      return
    }

    elapsed += dt
    speed = Math.min(MAX_SPEED, START_SPEED + elapsed * ACCELERATION)
    const step = speed * dt
    scroll += step
    distance += step
    setScore(Math.floor(distance / 8) + coffeeCount * COFFEE_POINTS)

    // Jump physics: a held jump rises fully, a tap is cut short; duck in the air drops fast.
    if (!player.onGround) {
      if (!keys.jump && player.vy < JUMP_CUT) player.vy = JUMP_CUT
      player.vy += (GRAVITY + (keys.duck ? FAST_FALL : 0)) * dt
      player.y += player.vy * dt
      if (player.y >= GROUND) {
        player.y = GROUND
        player.vy = 0
        player.onGround = true
      }
    }

    untilSpawn -= step
    if (untilSpawn <= 0) spawn()

    const box = playerBox()
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i]
      if (!o.active) continue
      o.x -= step * (o.kind === 'flyLow' || o.kind === 'flyHigh' ? 1.12 : 1)
      if (o.x + o.w < -8) {
        o.active = false
        continue
      }
      if (box.x < o.x + o.w - 2 && box.x + box.w > o.x + 2 && box.y < o.y + o.h - 2 && box.y + box.h > o.y + 2) {
        crash()
        return
      }
    }

    for (let i = 0; i < coffees.length; i++) {
      const cup = coffees[i]
      if (!cup.active) continue
      cup.x -= step
      if (cup.x < -20) cup.active = false
      else if (
        box.x < cup.x + sprites.coffee.w &&
        box.x + box.w > cup.x &&
        box.y < cup.y + sprites.coffee.h &&
        box.y + box.h > cup.y
      ) {
        cup.active = false
        coffeeCount += 1
        coffeeText = `COFFEE ${String(coffeeCount).padStart(2, '0')}`
        particles.burst(cup.x + 9, cup.y + 10, ['#fea55f', '#e5e9f0'], 12, 90)
        events.onSound('coin')
      }
    }
  }

  function blit(sprite: ISprite, x: number, y: number) {
    ctx.drawImage(sprite.image, snap(x), snap(y), sprite.w, sprite.h)
  }

  // Two blits of a field-wide tile, offset by how far the layer has scrolled.
  function tile(image: HTMLCanvasElement, factor: number, y: number, h: number) {
    const offset = snap((scroll * factor) % FIELD_W)
    ctx.drawImage(image, -offset, y, FIELD_W, h)
    ctx.drawImage(image, FIELD_W - offset, y, FIELD_W, h)
  }

  function render(state: string) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (shake > 0) ctx.translate(snap((Math.random() - 0.5) * shake * 16), snap((Math.random() - 0.5) * shake * 16))

    ctx.drawImage(sky, 0, 0, FIELD_W, GROUND)
    tile(far, 0.2, 0, GROUND)
    tile(near, 0.45, 0, GROUND)
    tile(ground, 1, GROUND, FIELD_H - GROUND)

    const flap = Math.floor(clock * 8) % 2 === 0
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i]
      if (!o.active) continue
      if (o.kind === 'bug') blit(flap ? sprites.bugA : sprites.bugB, o.x, o.y)
      else if (o.kind === 'block') blit(sprites.block, o.x, o.y)
      else blit(flap ? sprites.flyA : sprites.flyB, o.x, o.y)
    }

    for (let i = 0; i < coffees.length; i++) {
      const cup = coffees[i]
      // A gentle bob so the cups read as pickups, not scenery.
      if (cup.active) blit(sprites.coffee, cup.x, cup.y + Math.sin(clock * 5 + i) * 2)
    }

    if (player.alive) {
      const sprite = !player.onGround
        ? sprites.jump
        : keys.duck && state === 'playing'
          ? sprites.duck
          : Math.floor(scroll / 16) % 2 === 0 // legs step with distance, so the stride speeds up with the world
            ? sprites.runA
            : sprites.runB
      blit(sprite, PLAYER_X, player.y - sprite.h)
    }

    particles.render(ctx, snap)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    if (state === 'idle') return
    ctx.font = '500 11px "Fira Code", ui-monospace, monospace'
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    ctx.fillStyle = COLORS.hud
    ctx.fillText(scoreText, 8, 8)
    ctx.textAlign = 'right'
    ctx.fillStyle = '#fea55f'
    ctx.fillText(coffeeText, FIELD_W - 8, 8)
  }

  function jump() {
    if (!player.onGround || !player.alive) return
    player.vy = JUMP_VELOCITY
    player.onGround = false
    events.onSound('jump')
  }

  const arcade = createArcadeLoop({
    keyMap: {
      Space: 'jump',
      ArrowUp: 'jump',
      KeyW: 'jump',
      ArrowDown: 'duck',
      KeyS: 'duck',
    },
    keys,
    events,
    reset,
    update,
    render,
    onPress(action) {
      if (action === 'jump') jump()
    },
    // Touching the field is the jump button: press to jump, hold to go higher, lift to cut it short.
    pointer(_x, _y, phase) {
      if (phase === 'down') {
        if (!keys.jump) jump()
        keys.jump = true
      } else if (phase === 'up') {
        keys.jump = false
      }
    },
  })

  return arcade
}
