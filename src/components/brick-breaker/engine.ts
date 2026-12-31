import { createArcadeLoop, createParticles, IArcadeEvents, setupCanvas } from '@/components/games/arcade'

// Brick Breaker: paddle, ball, bricks. The ball moves in small sub-steps so it can't tunnel through a brick at speed,
// and brick hits look up only the grid cells the ball touches. Sprites are pre-rendered; nothing is allocated mid-game.

export const FIELD_W = 300
export const FIELD_H = 390

const HUD_H = 22
const COLS = 8
const BRICK_W = 33
const BRICK_H = 12
const GAP = 3
const MARGIN_X = (FIELD_W - (COLS * BRICK_W + (COLS - 1) * GAP)) / 2
const TOP = 44
const ROW_H = BRICK_H + GAP
const MAX_ROWS = 8

const PADDLE_Y = 360
const PADDLE_H = 8
const PADDLE_W = 52
const WIDE_W = 84
const PADDLE_SPEED = 340
const BALL = 6
const BALL_SPEED = 230
const LEVEL_SPEEDUP = 14
const HIT_SPEEDUP = 2.5
const MAX_BALL_SPEED = 420
const MAX_BOUNCE = (60 * Math.PI) / 180
const SUBSTEP = 3 // px per collision step
const START_LIVES = 3
const WIDE_FOR = 12
const SLOW_FOR = 8
const SLOW_FACTOR = 0.65
const DROP_CHANCE = 0.12

// '.' empty, 1-3 hit points, '#' steel (can't be broken, doesn't count towards clearing the level).
const LEVELS = [
  ['11111111', '11111111', '11111111', '11111111', '11111111'],
  ['...22...', '..2112..', '.211112.', '21111112', '11111111', '11111111'],
  ['2.2..2.2', '22222222', '1.1111.1', '11111111', '.3.11.3.', '11111111'],
  ['33333333', '1#1111#1', '11111111', '22.22.22', '11111111', '#1.11.1#'],
  ['...33...', '..2222..', '.211112.', '21122112', '.211112.', '..2222..', '...11...'],
]

const ROW_COLORS = ['#43d9ad', '#4d5bce', '#fea55f', '#e99287', '#43d9ad', '#4d5bce', '#fea55f', '#e99287']
const HP_COLORS: Record<number, string> = { 2: '#c98bdf', 3: '#e5e9f0' }
const STEEL = '#607b96'
const STEEL_HP = 99

type PowerKind = 'wide' | 'multi' | 'slow' | 'life'
const POWERS: Record<PowerKind, { letter: string; color: string }> = {
  wide: { letter: 'W', color: '#43d9ad' },
  multi: { letter: 'M', color: '#c98bdf' },
  slow: { letter: 'S', color: '#4d5bce' },
  life: { letter: '+', color: '#fea55f' },
}
const POWER_KINDS = Object.keys(POWERS) as PowerKind[]

function prerender(width: number, height: number, dpr: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  const ctx = canvas.getContext('2d')!
  ctx.scale(dpr, dpr)
  draw(ctx)
  return canvas
}

// A flat block with a light top edge and a dark bottom edge, the same pixel-bevel look as the rest of the arcade.
function bevel(ctx: CanvasRenderingContext2D, w: number, h: number, color: string) {
  ctx.fillStyle = color
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = 'rgba(255,255,255,0.28)'
  ctx.fillRect(0, 0, w, 2)
  ctx.fillStyle = 'rgba(0,0,0,0.3)'
  ctx.fillRect(0, h - 2, w, 2)
}

export function createEngine(canvas: HTMLCanvasElement, events: IArcadeEvents) {
  const { ctx, dpr, snap } = setupCanvas(canvas, FIELD_W, FIELD_H)
  const particles = createParticles(220, 3)

  // --- pre-rendered sprites ----------------------------------------------------------------------------------------
  const background = prerender(FIELD_W, FIELD_H, dpr, (c) => {
    c.fillStyle = '#07111f'
    c.fillRect(0, 0, FIELD_W, FIELD_H)
    c.fillStyle = 'rgba(96,123,150,0.13)'
    for (let y = 11; y < FIELD_H; y += 22) for (let x = 11; x < FIELD_W; x += 22) c.fillRect(x, y, 1, 1)
  })
  const brickImages = new Map<string, HTMLCanvasElement>()
  for (const color of new Set([...ROW_COLORS, ...Object.values(HP_COLORS)])) {
    brickImages.set(
      color,
      prerender(BRICK_W, BRICK_H, dpr, (c) => bevel(c, BRICK_W, BRICK_H, color)),
    )
  }
  brickImages.set(
    STEEL,
    prerender(BRICK_W, BRICK_H, dpr, (c) => {
      bevel(c, BRICK_W, BRICK_H, STEEL)
      c.fillStyle = '#9fb2c6'
      for (const x of [3, BRICK_W - 5]) c.fillRect(x, 5, 2, 2)
    }),
  )
  const paddleImages = {
    normal: prerender(PADDLE_W, PADDLE_H, dpr, (c) => bevel(c, PADDLE_W, PADDLE_H, '#fea55f')),
    wide: prerender(WIDE_W, PADDLE_H, dpr, (c) => bevel(c, WIDE_W, PADDLE_H, '#fea55f')),
  }
  const powerImages = {} as Record<PowerKind, HTMLCanvasElement>
  for (const kind of POWER_KINDS) {
    powerImages[kind] = prerender(18, 10, dpr, (c) => {
      bevel(c, 18, 10, POWERS[kind].color)
      c.fillStyle = '#07111f'
      c.font = '700 8px "Fira Code", ui-monospace, monospace'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(POWERS[kind].letter, 9, 5.5)
    })
  }

  // --- state -------------------------------------------------------------------------------------------------------
  // hp per grid cell; colour is derived from hp and row when drawn.
  const bricks = new Uint8Array(COLS * MAX_ROWS)
  const balls = Array.from({ length: 4 }, () => ({ active: false, x: 0, y: 0, vx: 0, vy: 0 }))
  const powers = Array.from({ length: 4 }, () => ({ active: false, kind: 'wide' as PowerKind, x: 0, y: 0 }))
  const keys = { left: false, right: false, launch: false }
  const paddle = { x: FIELD_W / 2, w: PADDLE_W }

  let score = 0
  let lives = START_LIVES
  let level = 1
  let ballSpeed = BALL_SPEED
  let isStuck = true // ball resting on the paddle, waiting for launch
  let stuckOffset = 0
  let chain = 0 // bricks broken since the ball last touched the paddle
  let wideFor = 0
  let slowFor = 0
  let bannerFor = 0
  let nextLevelIn = 0
  let dyingFor = 0
  let shake = 0
  let clock = 0
  let pointerX = -1

  let scoreText = 'SCORE 000000'
  let levelText = 'LEVEL 01'
  let effectText = ''

  function addScore(points: number) {
    score += points
    scoreText = `SCORE ${String(score).padStart(6, '0')}`
    events.onScore(score)
  }

  function loadLevel(number: number) {
    level = number
    levelText = `LEVEL ${String(level).padStart(2, '0')}`
    const layout = LEVELS[(level - 1) % LEVELS.length]
    // Every lap through the layouts adds a hit point to the bricks, so later laps aren't a repeat.
    const lap = Math.floor((level - 1) / LEVELS.length)
    bricks.fill(0)
    layout.forEach((row, r) => {
      for (let c = 0; c < COLS; c++) {
        const ch = row[c]
        if (ch === '#') bricks[r * COLS + c] = STEEL_HP
        else if (ch !== '.') bricks[r * COLS + c] = Math.min(3, Number(ch) + lap)
      }
    })
    ballSpeed = Math.min(MAX_BALL_SPEED, BALL_SPEED + (level - 1) * LEVEL_SPEEDUP)
    for (const power of powers) power.active = false
    wideFor = slowFor = 0
    bannerFor = 1.4
    serve()
  }

  function serve() {
    for (const ball of balls) ball.active = false
    balls[0].active = true
    isStuck = true
    stuckOffset = 0
    chain = 0
  }

  function launch() {
    if (!isStuck) return
    isStuck = false
    const ball = balls[0]
    const angle = (Math.random() - 0.5) * 0.6
    ball.vx = Math.sin(angle) * ballSpeed
    ball.vy = -Math.cos(angle) * ballSpeed
    events.onSound('bounce')
  }

  function reset() {
    score = 0
    addScore(0)
    lives = START_LIVES
    paddle.x = FIELD_W / 2
    paddle.w = PADDLE_W
    particles.clear()
    dyingFor = nextLevelIn = shake = 0
    loadLevel(1)
  }

  function brickColor(row: number, hp: number) {
    return hp === STEEL_HP ? STEEL : (HP_COLORS[hp] ?? ROW_COLORS[row])
  }

  function bricksLeft() {
    for (let i = 0; i < bricks.length; i++) if (bricks[i] > 0 && bricks[i] !== STEEL_HP) return true
    return false
  }

  function hitBrick(index: number) {
    const hp = bricks[index]
    const row = Math.floor(index / COLS)
    const x = MARGIN_X + (index % COLS) * (BRICK_W + GAP) + BRICK_W / 2
    const y = TOP + row * ROW_H + BRICK_H / 2
    if (hp === STEEL_HP) {
      events.onSound('hit')
      return
    }
    if (hp > 1) {
      bricks[index] = hp - 1
      addScore(5)
      particles.burst(x, y, [brickColor(row, hp)], 4, 50)
      events.onSound('hit')
      return
    }

    bricks[index] = 0
    chain += 1
    addScore(10 * Math.min(chain, 8))
    particles.burst(x, y, [brickColor(row, hp), '#e5e9f0'], 14, 110)
    events.onSound('brick')

    if (Math.random() < DROP_CHANCE) {
      const power = powers.find((item) => !item.active) // only on a break, so the closure is fine
      if (power) {
        power.active = true
        power.kind = POWER_KINDS[Math.floor(Math.random() * POWER_KINDS.length)]
        power.x = x
        power.y = y
      }
    }

    if (!bricksLeft()) {
      addScore(100 * level)
      events.onSound('power')
      for (const ball of balls) ball.active = false
      nextLevelIn = 1.2
    }
  }

  // Sub-stepped so a fast ball can't pass through a 12px brick between frames.
  function moveBall(ball: (typeof balls)[number], dt: number) {
    const speedScale = slowFor > 0 ? SLOW_FACTOR : 1
    const dx = ball.vx * dt * speedScale
    const dy = ball.vy * dt * speedScale
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / SUBSTEP))

    for (let s = 0; s < steps && ball.active; s++) {
      ball.x += dx / steps
      ball.y += dy / steps

      if (ball.x < 0) {
        ball.x = 0
        ball.vx = Math.abs(ball.vx)
        events.onSound('bounce')
      } else if (ball.x + BALL > FIELD_W) {
        ball.x = FIELD_W - BALL
        ball.vx = -Math.abs(ball.vx)
        events.onSound('bounce')
      }
      if (ball.y < HUD_H) {
        ball.y = HUD_H
        ball.vy = Math.abs(ball.vy)
        events.onSound('bounce')
      }

      // Paddle: the further from centre it lands, the steeper it leaves.
      const left = paddle.x - paddle.w / 2
      if (ball.vy > 0 && ball.y + BALL >= PADDLE_Y && ball.y <= PADDLE_Y + PADDLE_H) {
        if (ball.x + BALL >= left && ball.x <= left + paddle.w) {
          const hit = Math.max(-1, Math.min(1, (ball.x + BALL / 2 - paddle.x) / (paddle.w / 2)))
          ballSpeed = Math.min(MAX_BALL_SPEED, ballSpeed + HIT_SPEEDUP)
          ball.vx = Math.sin(hit * MAX_BOUNCE) * ballSpeed
          ball.vy = -Math.cos(hit * MAX_BOUNCE) * ballSpeed
          ball.y = PADDLE_Y - BALL
          chain = 0
          events.onSound('bounce')
        }
      }

      if (ball.y > FIELD_H) {
        ball.active = false
        return
      }

      // Bricks: check only the cells under the ball's corners, and resolve one hit per step.
      if (ball.y > TOP + MAX_ROWS * ROW_H || ball.y + BALL < TOP) continue
      const c0 = Math.floor((ball.x - MARGIN_X) / (BRICK_W + GAP))
      const c1 = Math.floor((ball.x + BALL - MARGIN_X) / (BRICK_W + GAP))
      const r0 = Math.floor((ball.y - TOP) / ROW_H)
      const r1 = Math.floor((ball.y + BALL - TOP) / ROW_H)
      let hitIndex = -1
      for (let r = r0; r <= r1 && hitIndex < 0; r++) {
        if (r < 0 || r >= MAX_ROWS) continue
        for (let c = c0; c <= c1 && hitIndex < 0; c++) {
          if (c < 0 || c >= COLS || bricks[r * COLS + c] === 0) continue
          const bx = MARGIN_X + c * (BRICK_W + GAP)
          const by = TOP + r * ROW_H
          if (ball.x + BALL > bx && ball.x < bx + BRICK_W && ball.y + BALL > by && ball.y < by + BRICK_H) {
            hitIndex = r * COLS + c
            // Bounce off the side with the shallower overlap.
            const overlapX = Math.min(ball.x + BALL - bx, bx + BRICK_W - ball.x)
            const overlapY = Math.min(ball.y + BALL - by, by + BRICK_H - ball.y)
            if (overlapX < overlapY) {
              ball.vx = ball.x + BALL / 2 < bx + BRICK_W / 2 ? -Math.abs(ball.vx) : Math.abs(ball.vx)
            } else {
              ball.vy = ball.y + BALL / 2 < by + BRICK_H / 2 ? -Math.abs(ball.vy) : Math.abs(ball.vy)
            }
          }
        }
      }
      if (hitIndex >= 0) {
        hitBrick(hitIndex)
        // Never let the ball settle into a near-horizontal path that takes forever to come back.
        const minVy = ballSpeed * 0.3
        if (Math.abs(ball.vy) < minVy) ball.vy = Math.sign(ball.vy || 1) * minVy
        if (nextLevelIn > 0) return
      }
    }
  }

  function loseBall() {
    lives -= 1
    shake = 0.3
    events.onSound('blast')
    if (lives <= 0) {
      dyingFor = 1
      return
    }
    paddle.w = PADDLE_W
    wideFor = slowFor = 0
    for (const power of powers) power.active = false
    serve()
  }

  function catchPower(kind: PowerKind) {
    events.onSound('power')
    addScore(25)
    if (kind === 'wide') {
      wideFor = WIDE_FOR
      paddle.w = WIDE_W
    } else if (kind === 'slow') {
      slowFor = SLOW_FOR
    } else if (kind === 'life') {
      lives = Math.min(lives + 1, 5)
    } else {
      // Two extra balls split off from one in play, fanned out either side of it.
      const source = balls.find((ball) => ball.active)
      if (!source || isStuck) return
      const angle = Math.atan2(source.vx, -source.vy)
      for (const offset of [-0.45, 0.45]) {
        const ball = balls.find((item) => !item.active)
        if (!ball) break
        ball.active = true
        ball.x = source.x
        ball.y = source.y
        ball.vx = Math.sin(angle + offset) * ballSpeed
        ball.vy = -Math.abs(Math.cos(angle + offset) * ballSpeed)
      }
    }
  }

  function update(dt: number, state: string) {
    clock += dt
    shake = Math.max(0, shake - dt)
    bannerFor = Math.max(0, bannerFor - dt)
    particles.update(dt, 300)
    if (state !== 'playing') return

    if (dyingFor > 0) {
      dyingFor -= dt
      if (dyingFor <= 0) {
        arcade.over()
        events.onGameOver(score)
      }
      return
    }

    if (nextLevelIn > 0) {
      nextLevelIn -= dt
      if (nextLevelIn <= 0) loadLevel(level + 1)
      return
    }

    // Paddle: keyboard moves it; the pointer, once used, sets its position directly.
    const direction = (keys.right ? 1 : 0) - (keys.left ? 1 : 0)
    if (direction) {
      pointerX = -1
      paddle.x += direction * PADDLE_SPEED * dt
    } else if (pointerX >= 0) {
      paddle.x = pointerX
    }
    paddle.x = Math.max(paddle.w / 2, Math.min(FIELD_W - paddle.w / 2, paddle.x))

    if (wideFor > 0) {
      wideFor -= dt
      if (wideFor <= 0) paddle.w = PADDLE_W
    }
    if (slowFor > 0) slowFor -= dt
    const effect = wideFor > 0 ? `WIDE ${Math.ceil(wideFor)}` : slowFor > 0 ? `SLOW ${Math.ceil(slowFor)}` : ''
    if (effect !== effectText) effectText = effect

    if (isStuck) {
      const ball = balls[0]
      ball.x = paddle.x + stuckOffset - BALL / 2
      ball.y = PADDLE_Y - BALL
    } else {
      let anyActive = false
      for (let i = 0; i < balls.length; i++) {
        if (!balls[i].active) continue
        moveBall(balls[i], dt)
        if (balls[i].active) anyActive = true
      }
      if (nextLevelIn > 0) return
      if (!anyActive) loseBall()
    }

    for (let i = 0; i < powers.length; i++) {
      const power = powers[i]
      if (!power.active) continue
      power.y += 90 * dt
      if (power.y > FIELD_H) power.active = false
      else if (
        power.y + 5 >= PADDLE_Y &&
        power.y - 5 <= PADDLE_Y + PADDLE_H &&
        Math.abs(power.x - paddle.x) < paddle.w / 2 + 9
      ) {
        power.active = false
        catchPower(power.kind)
      }
    }
  }

  function render(state: string) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (shake > 0) ctx.translate(snap((Math.random() - 0.5) * shake * 14), snap((Math.random() - 0.5) * shake * 14))
    ctx.drawImage(background, 0, 0, FIELD_W, FIELD_H)

    for (let i = 0; i < bricks.length; i++) {
      const hp = bricks[i]
      if (!hp) continue
      const row = Math.floor(i / COLS)
      const x = MARGIN_X + (i % COLS) * (BRICK_W + GAP)
      ctx.drawImage(brickImages.get(brickColor(row, hp))!, snap(x), TOP + row * ROW_H, BRICK_W, BRICK_H)
    }

    for (let i = 0; i < powers.length; i++) {
      const power = powers[i]
      if (power.active) ctx.drawImage(powerImages[power.kind], snap(power.x - 9), snap(power.y - 5), 18, 10)
    }

    if (state !== 'idle' && dyingFor <= 0) {
      const image = paddle.w === WIDE_W ? paddleImages.wide : paddleImages.normal
      ctx.drawImage(image, snap(paddle.x - paddle.w / 2), PADDLE_Y, paddle.w, PADDLE_H)
      ctx.fillStyle = '#e5e9f0'
      for (let i = 0; i < balls.length; i++) {
        const ball = balls[i]
        if (ball.active) ctx.fillRect(snap(ball.x), snap(ball.y), BALL, BALL)
      }
    }

    particles.render(ctx, snap)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (state === 'idle') return

    ctx.font = '500 11px "Fira Code", ui-monospace, monospace'
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    ctx.fillStyle = '#e5e9f0'
    ctx.fillText(scoreText, 8, 8)
    ctx.textAlign = 'right'
    ctx.fillStyle = '#607b96'
    ctx.fillText(levelText, FIELD_W - 8, 8)

    for (let i = 0; i < lives; i++) ctx.drawImage(paddleImages.normal, 8 + i * 20, FIELD_H - 14, 16, 4)
    if (effectText) {
      ctx.fillStyle = slowFor > 0 && wideFor <= 0 ? '#8b96f0' : '#43d9ad'
      ctx.fillText(effectText, FIELD_W - 8, FIELD_H - 18)
    }

    if (isStuck && dyingFor <= 0 && Math.floor(clock * 2) % 2 === 0) {
      ctx.textAlign = 'center'
      ctx.fillStyle = '#607b96'
      ctx.fillText('space or click to launch', FIELD_W / 2, PADDLE_Y - 34)
    }
    if (bannerFor > 0 && Math.floor(bannerFor * 5) % 2 === 0) {
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = '700 20px "Fira Code", ui-monospace, monospace'
      ctx.fillStyle = '#43d9ad'
      ctx.fillText(levelText, FIELD_W / 2, 250)
    }
  }

  // The start screen shows the first level's wall behind the title.
  loadLevel(1)

  const arcade = createArcadeLoop({
    keyMap: {
      ArrowLeft: 'left',
      KeyA: 'left',
      ArrowRight: 'right',
      KeyD: 'right',
      Space: 'launch',
      ArrowUp: 'launch',
      KeyW: 'launch',
    },
    keys,
    events,
    reset,
    update,
    render,
    onPress(action) {
      if (action === 'launch') launch()
    },
    pointer(x, _y, phase) {
      if (phase === 'up') return
      pointerX = x
      if (phase === 'down') launch()
    },
  })

  return arcade
}
