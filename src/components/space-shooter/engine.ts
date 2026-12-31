import type { PointerPhase } from '@/components/games/arcade'
import { buildSprites, ISprite } from '@/components/space-shooter/sprites'

// Canvas engine for the space shooter. Built for a steady frame rate: one requestAnimationFrame loop, every entity in
// a fixed pool allocated up front (nothing is created mid-game, so the garbage collector never stalls a frame),
// sprites pre-rendered to bitmaps, and React kept out of the loop: it only hears about score and state changes.

export const FIELD_W = 300
export const FIELD_H = 390
const PIXEL = 3 // CSS pixels per art pixel

const PLAYER_SPEED = 175
const PLAYER_FIRE_EVERY = 0.16
const PLAYER_BULLET_SPEED = 360
// The ship can fly the whole field, stopping just under the score and wave readout.
const HUD_H = 22
const SPREAD_DURATION = 8
const INVULNERABLE_FOR = 2
const START_LIVES = 3
const MAX_STEP = 1 / 30 // a long frame (tab switch, GC elsewhere) never teleports anything

const COLORS = {
  bg: '#07111f',
  playerBullet: '#ffd9b0',
  enemyBullet: '#e99287',
  flame: ['#fea55f', '#e99287'],
  hud: '#e5e9f0',
  dim: '#607b96',
  mint: '#43d9ad',
}

export type EngineState = 'idle' | 'playing' | 'paused' | 'over'
type EnemyKind = 'drone' | 'dart' | 'gunship'

interface IEnemyType {
  sprite: 'drone' | 'dart' | 'gunship'
  hp: number
  score: number
  colors: string[]
}

const ENEMY_TYPES: Record<EnemyKind, IEnemyType> = {
  drone: { sprite: 'drone', hp: 1, score: 10, colors: ['#43d9ad', '#e5e9f0', '#2a9d7f'] },
  dart: { sprite: 'dart', hp: 1, score: 25, colors: ['#e99287', '#fea55f', '#e5e9f0'] },
  gunship: { sprite: 'gunship', hp: 6, score: 80, colors: ['#c98bdf', '#4d5bce', '#e5e9f0', '#fea55f'] },
}

interface IBullet {
  active: boolean
  x: number
  y: number
  vx: number
  vy: number
}

interface IEnemy {
  active: boolean
  kind: EnemyKind
  x: number // centre
  y: number
  vx: number
  vy: number
  baseX: number
  amp: number
  hp: number
  t: number
  phase: number // behaviour stage
  fireIn: number
  flash: number
}

interface ISpawn {
  at: number
  kind: EnemyKind
  x: number
  amp: number
}

interface IPowerUp {
  active: boolean
  x: number
  y: number
  t: number
}

const pool = <T>(size: number, make: () => T) => Array.from({ length: size }, make)
const bullet = (): IBullet => ({ active: false, x: 0, y: 0, vx: 0, vy: 0 })

export interface IEngineEvents {
  onScore: (score: number) => void
  onState: (state: EngineState) => void
  onGameOver: (score: number) => void
  onSound: (sound: 'shoot' | 'hit' | 'pop' | 'blast' | 'power') => void
}

export function createEngine(canvas: HTMLCanvasElement, events: IEngineEvents) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3)
  canvas.width = Math.round(FIELD_W * dpr)
  canvas.height = Math.round(FIELD_H * dpr)
  // alpha:false lets the browser skip compositing the canvas against the page behind it.
  const ctx = canvas.getContext('2d', { alpha: false })!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.imageSmoothingEnabled = false

  const sprites = buildSprites(PIXEL, dpr)
  // Positions snap to device pixels, not CSS pixels: on a 2x screen that halves the step, so motion is smooth
  // instead of moving in uneven 2-3px jumps, and the art stays on the pixel grid so it never blurs or shimmers.
  const snap = (value: number) => Math.round(value * dpr) / dpr

  // --- pools -------------------------------------------------------------------------------------------------------
  const playerBullets = pool(48, bullet)
  const enemyBullets = pool(96, bullet)
  const enemies = pool<IEnemy>(40, () => ({
    active: false,
    kind: 'drone',
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    baseX: 0,
    amp: 0,
    hp: 0,
    t: 0,
    phase: 0,
    fireIn: 0,
    flash: 0,
  }))
  const powerUps = pool<IPowerUp>(4, () => ({ active: false, x: 0, y: 0, t: 0 }))
  const spawns = pool<ISpawn>(64, () => ({ at: 0, kind: 'drone', x: 0, amp: 0 }))

  // Particles and stars as flat typed arrays: no objects at all, and tight loops over contiguous memory.
  const MAX_PARTICLES = 360
  const px = new Float32Array(MAX_PARTICLES)
  const py = new Float32Array(MAX_PARTICLES)
  const pvx = new Float32Array(MAX_PARTICLES)
  const pvy = new Float32Array(MAX_PARTICLES)
  const plife = new Float32Array(MAX_PARTICLES)
  const pmax = new Float32Array(MAX_PARTICLES)
  const pcolor: string[] = new Array(MAX_PARTICLES).fill('#fff')
  let nextParticle = 0

  const STAR_LAYERS = [
    { count: 40, speed: 10, size: 1, color: '#1e3a55' },
    { count: 22, speed: 26, size: 1, color: '#607b96' },
    { count: 10, speed: 58, size: 2, color: '#c9d4e0' },
  ]
  const stars = STAR_LAYERS.map((layer) => {
    const xs = new Float32Array(layer.count)
    const ys = new Float32Array(layer.count)
    for (let i = 0; i < layer.count; i++) {
      xs[i] = Math.random() * FIELD_W
      ys[i] = Math.random() * FIELD_H
    }
    return { ...layer, xs, ys }
  })

  // --- game state --------------------------------------------------------------------------------------------------
  let state: EngineState = 'idle'
  let score = 0
  let lives = START_LIVES
  let wave = 0
  let waveClock = 0
  let spawnCount = 0
  let spawnIndex = 0
  let bannerFor = 0
  let nextWaveIn = 0
  let dyingFor = 0
  let shake = 0
  let clock = 0

  const player = { x: FIELD_W / 2, y: FIELD_H - 40, fireIn: 0, invulnerable: 0, spread: 0, alive: true }
  const keys = { left: false, right: false, up: false, down: false, fire: false }
  // Touch: the ship follows the finger's movement from where it went down (never jumps under it), and fires while held.
  const drag = { active: false, fingerX: 0, fingerY: 0, shipX: 0, shipY: 0, toX: 0, toY: 0 }

  // HUD strings are rebuilt only when their value changes, not every frame.
  let scoreText = 'SCORE 000000'
  let waveText = 'WAVE 01'
  let spreadSeconds = 0
  let spreadText = ''

  function setState(next: EngineState) {
    if (state === next) return
    state = next
    events.onState(next)
  }

  function addScore(points: number) {
    score += points
    scoreText = `SCORE ${String(score).padStart(6, '0')}`
    events.onScore(score)
  }

  // --- spawning ----------------------------------------------------------------------------------------------------
  function queue(at: number, kind: EnemyKind, x: number, amp = 0) {
    if (spawnCount >= spawns.length) return
    const spawn = spawns[spawnCount++]
    spawn.at = at
    spawn.kind = kind
    spawn.x = x
    spawn.amp = amp
  }

  // Each wave is a timeline of spawns that grows with the wave number: more drone columns, then darts that dive at the
  // player, then gunships that park and shoot back.
  function startWave(number: number) {
    wave = number
    waveText = `WAVE ${String(wave).padStart(2, '0')}`
    waveClock = 0
    spawnCount = 0
    spawnIndex = 0
    bannerFor = 1.6

    let t = 1.2
    const columns = 1 + Math.ceil(wave / 2)
    for (let c = 0; c < columns; c++) {
      const x = 40 + Math.random() * (FIELD_W - 80)
      const amp = 18 + Math.random() * 30
      for (let i = 0; i < 5; i++) queue(t + i * 0.32, 'drone', x, amp)
      t += 2.2
    }

    if (wave >= 2) {
      const darts = Math.min(1 + wave, 12)
      let dt = 2
      for (let i = 0; i < darts; i++) {
        queue(dt, 'dart', 24 + Math.random() * (FIELD_W - 48))
        dt += Math.max(0.45, 1.1 - wave * 0.05)
      }
    }

    if (wave >= 3) {
      const gunships = Math.min(Math.floor((wave - 1) / 2), 4)
      for (let i = 0; i < gunships; i++) queue(3 + i * 3.5, 'gunship', 50 + Math.random() * (FIELD_W - 100))
    }

    // Keep the timeline in order so the spawner only ever looks at the next entry.
    spawns
      .slice(0, spawnCount)
      .sort((a, b) => a.at - b.at)
      .forEach((spawn, i) => (spawns[i] = spawn))
  }

  function spawnEnemy(spawn: ISpawn) {
    let enemy: IEnemy | undefined
    for (let i = 0; i < enemies.length && !enemy; i++) if (!enemies[i].active) enemy = enemies[i]
    if (!enemy) return
    const type = ENEMY_TYPES[spawn.kind]
    enemy.active = true
    enemy.kind = spawn.kind
    enemy.x = spawn.x
    enemy.baseX = spawn.x
    enemy.y = -sprites[type.sprite].h
    enemy.amp = spawn.amp
    enemy.hp = type.hp + (spawn.kind === 'gunship' ? Math.floor(wave / 4) : 0)
    enemy.t = 0
    enemy.phase = 0
    enemy.flash = 0
    enemy.vx = spawn.kind === 'gunship' ? (Math.random() < 0.5 ? -1 : 1) * (34 + wave * 2) : 0
    enemy.vy = spawn.kind === 'drone' ? 52 + wave * 3 : spawn.kind === 'dart' ? 95 : 42
    enemy.fireIn = spawn.kind === 'gunship' ? 1.2 : 1.5 + Math.random() * 3.5
  }

  // --- helpers -----------------------------------------------------------------------------------------------------
  function fire(list: IBullet[], x: number, y: number, vx: number, vy: number) {
    for (let i = 0; i < list.length; i++) {
      const b = list[i]
      if (b.active) continue
      b.active = true
      b.x = x
      b.y = y
      b.vx = vx
      b.vy = vy
      return
    }
  }

  function aimAtPlayer(x: number, y: number, speed: number, angleOffset = 0) {
    const angle = Math.atan2(player.y - y, player.x - x) + angleOffset
    fire(enemyBullets, x, y, Math.cos(angle) * speed, Math.sin(angle) * speed)
  }

  function burst(x: number, y: number, colors: string[], count: number, speed: number) {
    for (let i = 0; i < count; i++) {
      const p = nextParticle
      nextParticle = (nextParticle + 1) % MAX_PARTICLES // ring buffer: the oldest spark is recycled
      const angle = Math.random() * Math.PI * 2
      const velocity = speed * (0.35 + Math.random() * 0.65)
      px[p] = x
      py[p] = y
      pvx[p] = Math.cos(angle) * velocity
      pvy[p] = Math.sin(angle) * velocity
      pmax[p] = plife[p] = 0.35 + Math.random() * 0.45
      pcolor[p] = colors[i % colors.length]
    }
  }

  const overlaps = (ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number) =>
    Math.abs(ax - bx) * 2 < aw + bw && Math.abs(ay - by) * 2 < ah + bh

  function hitPlayer() {
    if (player.invulnerable > 0 || !player.alive) return
    lives -= 1
    shake = 0.35
    burst(player.x, player.y, ['#fea55f', '#e99287', '#e5e9f0'], 40, 150)
    events.onSound('blast')

    if (lives <= 0) {
      player.alive = false
      dyingFor = 1.3
      return
    }

    player.invulnerable = INVULNERABLE_FOR
    player.spread = 0
  }

  function killEnemy(enemy: IEnemy) {
    const type = ENEMY_TYPES[enemy.kind]
    enemy.active = false
    addScore(type.score)
    burst(enemy.x, enemy.y, type.colors, enemy.kind === 'gunship' ? 36 : 16, enemy.kind === 'gunship' ? 130 : 95)
    events.onSound('pop')

    const dropChance = enemy.kind === 'gunship' ? 1 : 0.035
    if (Math.random() < dropChance) {
      const power = powerUps.find((item) => !item.active) // rare (on a kill), so the closure is fine here
      if (power) {
        power.active = true
        power.x = enemy.x
        power.y = enemy.y
        power.t = 0
      }
    }
  }

  function anyEnemyActive() {
    for (let i = 0; i < enemies.length; i++) if (enemies[i].active) return true
    return false
  }

  // --- update ------------------------------------------------------------------------------------------------------
  function updateStars(dt: number) {
    for (const layer of stars) {
      const distance = layer.speed * dt
      for (let i = 0; i < layer.count; i++) {
        layer.ys[i] += distance
        if (layer.ys[i] > FIELD_H) {
          layer.ys[i] -= FIELD_H
          layer.xs[i] = Math.random() * FIELD_W
        }
      }
    }
  }

  function updateParticles(dt: number) {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (plife[i] <= 0) continue
      plife[i] -= dt
      px[i] += pvx[i] * dt
      py[i] += pvy[i] * dt
      pvx[i] *= 0.96
      pvy[i] *= 0.96
    }
  }

  function updatePlayer(dt: number) {
    if (!player.alive) return
    const dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0)
    const dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0)
    // Diagonals are normalised so they aren't faster than straight lines.
    const length = dx && dy ? Math.SQRT1_2 : 1
    const half = sprites.player.w / 2
    const nextX = drag.active ? drag.toX : player.x + dx * length * PLAYER_SPEED * dt
    const nextY = drag.active ? drag.toY : player.y + dy * length * PLAYER_SPEED * dt
    player.x = Math.min(FIELD_W - half, Math.max(half, nextX))
    player.y = Math.min(FIELD_H - sprites.player.h / 2 - 6, Math.max(HUD_H + sprites.player.h / 2, nextY))

    player.invulnerable = Math.max(0, player.invulnerable - dt)
    player.spread = Math.max(0, player.spread - dt)
    player.fireIn -= dt

    if ((keys.fire || drag.active) && player.fireIn <= 0) {
      player.fireIn = PLAYER_FIRE_EVERY
      const noseY = player.y - sprites.player.h / 2
      fire(playerBullets, player.x, noseY, 0, -PLAYER_BULLET_SPEED)
      if (player.spread > 0) {
        fire(playerBullets, player.x - 6, noseY + 6, -70, -PLAYER_BULLET_SPEED)
        fire(playerBullets, player.x + 6, noseY + 6, 70, -PLAYER_BULLET_SPEED)
      }
      events.onSound('shoot')
    }
  }

  function updateEnemies(dt: number) {
    const bulletSpeed = Math.min(105 + wave * 7, 200)

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i]
      if (!e.active) continue
      e.t += dt
      e.flash = Math.max(0, e.flash - dt)

      if (e.kind === 'drone') {
        e.y += e.vy * dt
        e.x = e.baseX + Math.sin(e.t * 2.3) * e.amp
        if (wave >= 3) {
          e.fireIn -= dt
          if (e.fireIn <= 0 && e.y > 0 && e.y < player.y - 60) {
            e.fireIn = 2.5 + Math.random() * 3
            fire(enemyBullets, e.x, e.y + 8, 0, bulletSpeed)
          }
        }
      } else if (e.kind === 'dart') {
        // Drop in, hover while lining up, then dive straight at where the player was.
        if (e.phase === 0) {
          e.y += e.vy * dt
          if (e.y > 50 + (e.baseX % 60)) {
            e.phase = 1
            e.t = 0
          }
        } else if (e.phase === 1) {
          e.x = e.baseX + Math.sin(e.t * 18) * 1.5
          if (e.t > 0.55) {
            e.phase = 2
            const speed = 190 + wave * 8
            const angle = Math.atan2(player.y - e.y, player.x - e.x)
            e.vx = Math.cos(angle) * speed
            e.vy = Math.sin(angle) * speed
          }
        } else {
          e.x += e.vx * dt
          e.y += e.vy * dt
        }
      } else {
        // Gunship: descend, strafe and shoot aimed volleys, then drift off the bottom after a while.
        if (e.phase === 0) {
          e.y += e.vy * dt
          if (e.y > 56) e.phase = 1
        } else {
          e.x += e.vx * dt
          const half = sprites.gunship.w / 2
          if (e.x < half || e.x > FIELD_W - half) {
            e.vx = -e.vx
            e.x = Math.min(FIELD_W - half, Math.max(half, e.x))
          }
          if (e.t > 12) e.y += 22 * dt
          e.fireIn -= dt
          if (e.fireIn <= 0) {
            e.fireIn = Math.max(0.8, 1.6 - wave * 0.05)
            aimAtPlayer(e.x, e.y + 10, bulletSpeed)
            if (wave >= 6) {
              aimAtPlayer(e.x, e.y + 10, bulletSpeed, -0.22)
              aimAtPlayer(e.x, e.y + 10, bulletSpeed, 0.22)
            }
          }
        }
      }

      if (e.y > FIELD_H + 30 || e.x < -40 || e.x > FIELD_W + 40) e.active = false
    }
  }

  function updateBullets(list: IBullet[], dt: number) {
    for (let i = 0; i < list.length; i++) {
      const b = list[i]
      if (!b.active) continue
      b.x += b.vx * dt
      b.y += b.vy * dt
      if (b.y < -12 || b.y > FIELD_H + 12 || b.x < -12 || b.x > FIELD_W + 12) b.active = false
    }
  }

  function updateCollisions() {
    // Player shots against enemies.
    for (let i = 0; i < playerBullets.length; i++) {
      const b = playerBullets[i]
      if (!b.active) continue
      for (let j = 0; j < enemies.length; j++) {
        const e = enemies[j]
        if (!e.active) continue
        const sprite = sprites[ENEMY_TYPES[e.kind].sprite]
        if (!overlaps(b.x, b.y, 3, 9, e.x, e.y, sprite.w, sprite.h)) continue
        b.active = false
        e.hp -= 1
        e.flash = 0.06
        if (e.hp <= 0) killEnemy(e)
        else {
          burst(b.x, b.y - 4, ENEMY_TYPES[e.kind].colors, 3, 60)
          events.onSound('hit')
        }
        break
      }
    }

    if (!player.alive) return
    // A small hitbox around the cockpit: forgiving, like the arcade games this nods to.
    const hitW = 7
    const hitH = 9

    for (let i = 0; i < enemyBullets.length; i++) {
      const b = enemyBullets[i]
      if (!b.active || !overlaps(b.x, b.y, 4, 4, player.x, player.y, hitW, hitH)) continue
      b.active = false
      hitPlayer()
    }

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i]
      if (!e.active) continue
      const sprite = sprites[ENEMY_TYPES[e.kind].sprite]
      if (!overlaps(e.x, e.y, sprite.w * 0.8, sprite.h * 0.8, player.x, player.y, hitW + 6, hitH + 6)) continue
      if (player.invulnerable > 0) continue
      if (e.kind === 'gunship') {
        e.hp -= 2
        if (e.hp <= 0) killEnemy(e)
      } else killEnemy(e)
      hitPlayer()
    }

    for (let i = 0; i < powerUps.length; i++) {
      const p = powerUps[i]
      if (!p.active || !overlaps(p.x, p.y, sprites.power.w, sprites.power.h, player.x, player.y, 24, 24)) continue
      p.active = false
      player.spread = SPREAD_DURATION
      addScore(50)
      burst(p.x, p.y, ['#4d5bce', '#e5e9f0'], 14, 80)
      events.onSound('power')
    }
  }

  function update(dt: number) {
    clock += dt
    updateStars(dt)
    updateParticles(dt)
    if (state !== 'playing') return

    shake = Math.max(0, shake - dt)
    bannerFor = Math.max(0, bannerFor - dt)

    waveClock += dt
    while (spawnIndex < spawnCount && spawns[spawnIndex].at <= waveClock) spawnEnemy(spawns[spawnIndex++])

    updatePlayer(dt)
    updateEnemies(dt)
    updateBullets(playerBullets, dt)
    updateBullets(enemyBullets, dt)
    for (let i = 0; i < powerUps.length; i++) {
      const p = powerUps[i]
      if (!p.active) continue
      p.t += dt
      p.y += 48 * dt
      p.x += Math.sin(p.t * 3) * 20 * dt
      if (p.y > FIELD_H + 20) p.active = false
    }
    updateCollisions()

    if (!player.alive) {
      dyingFor -= dt
      if (dyingFor <= 0) {
        setState('over')
        events.onGameOver(score)
      }
      return
    }

    // Wave cleared once everything has spawned and nothing is left on screen.
    if (spawnIndex >= spawnCount && !anyEnemyActive()) {
      if (nextWaveIn <= 0) nextWaveIn = 1.4
      nextWaveIn -= dt
      if (nextWaveIn <= 0) startWave(wave + 1)
    }
  }

  // --- render ------------------------------------------------------------------------------------------------------
  function blit(sprite: ISprite, x: number, y: number, flash = false) {
    ctx.drawImage(
      flash ? sprite.flash : sprite.image,
      snap(x - sprite.w / 2),
      snap(y - sprite.h / 2),
      sprite.w,
      sprite.h,
    )
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = COLORS.bg
    ctx.fillRect(0, 0, FIELD_W, FIELD_H)

    for (const layer of stars) {
      ctx.fillStyle = layer.color
      for (let i = 0; i < layer.count; i++) ctx.fillRect(snap(layer.xs[i]), snap(layer.ys[i]), layer.size, layer.size)
    }

    if (shake > 0) {
      const magnitude = shake * 10
      ctx.translate(snap((Math.random() - 0.5) * magnitude), snap((Math.random() - 0.5) * magnitude))
    }

    if (state !== 'idle') {
      for (let i = 0; i < powerUps.length; i++) {
        const p = powerUps[i]
        if (p.active && (p.t * 6) % 2 > 0.3) blit(sprites.power, p.x, p.y)
      }

      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i]
        if (e.active) blit(sprites[ENEMY_TYPES[e.kind].sprite], e.x, e.y, e.flash > 0)
      }

      ctx.fillStyle = COLORS.enemyBullet
      for (let i = 0; i < enemyBullets.length; i++) {
        const b = enemyBullets[i]
        if (b.active) ctx.fillRect(snap(b.x - 2), snap(b.y - 2), 4, 4)
      }

      ctx.fillStyle = COLORS.playerBullet
      for (let i = 0; i < playerBullets.length; i++) {
        const b = playerBullets[i]
        if (b.active) ctx.fillRect(snap(b.x - 1.5), snap(b.y - 5), 3, 9)
      }

      // Blink while invulnerable after a hit.
      const visible = player.invulnerable === 0 || Math.floor(player.invulnerable * 12) % 2 === 0
      if (player.alive && visible) {
        const bottom = player.y + sprites.player.h / 2
        ctx.fillStyle = COLORS.flame[Math.floor(clock * 20) % 2]
        ctx.fillRect(snap(player.x - 1.5), snap(bottom), 3, 3 + (Math.floor(clock * 30) % 2) * 3)
        blit(sprites.player, player.x, player.y)
      }
    }

    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (plife[i] <= 0) continue
      ctx.globalAlpha = plife[i] / pmax[i]
      ctx.fillStyle = pcolor[i]
      ctx.fillRect(snap(px[i]), snap(py[i]), PIXEL, PIXEL)
    }
    ctx.globalAlpha = 1
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    if (state === 'idle') return

    ctx.font = '500 11px "Fira Code", ui-monospace, monospace'
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    ctx.fillStyle = COLORS.hud
    ctx.fillText(scoreText, 8, 8)
    ctx.textAlign = 'right'
    ctx.fillStyle = COLORS.dim
    ctx.fillText(waveText, FIELD_W - 8, 8)

    for (let i = 0; i < lives; i++) {
      ctx.drawImage(sprites.player.image, 8 + i * 16, FIELD_H - 20, sprites.player.w / 2, sprites.player.h / 2)
    }
    if (player.spread > 0) {
      const seconds = Math.ceil(player.spread)
      if (seconds !== spreadSeconds) {
        spreadSeconds = seconds
        spreadText = `SPREAD ${seconds}`
      }
      ctx.textAlign = 'right'
      ctx.fillStyle = '#8b96f0'
      ctx.fillText(spreadText, FIELD_W - 8, FIELD_H - 20)
    }

    if (bannerFor > 0 && Math.floor(bannerFor * 5) % 2 === 0) {
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = '700 20px "Fira Code", ui-monospace, monospace'
      ctx.fillStyle = COLORS.mint
      ctx.fillText(waveText, FIELD_W / 2, FIELD_H * 0.38)
    }
  }

  // --- loop --------------------------------------------------------------------------------------------------------
  let frame = 0
  let last = 0

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const dt = Math.min((now - last) / 1000, MAX_STEP)
    last = now
    update(dt)
    render()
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

  function reset() {
    for (const list of [playerBullets, enemyBullets]) for (const b of list) b.active = false
    for (const e of enemies) e.active = false
    for (const p of powerUps) p.active = false
    plife.fill(0)
    score = 0
    addScore(0)
    lives = START_LIVES
    shake = 0
    nextWaveIn = 0
    player.x = FIELD_W / 2
    player.y = FIELD_H - 40
    player.fireIn = 0
    player.invulnerable = 1
    player.spread = 0
    player.alive = true
  }

  const KEY_MAP: Record<string, keyof typeof keys> = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    Space: 'fire',
    KeyJ: 'fire',
    KeyZ: 'fire',
  }

  function releaseKeys() {
    keys.left = keys.right = keys.up = keys.down = keys.fire = false
    drag.active = false
  }

  run() // the idle starfield behind the start screen

  return {
    start() {
      reset()
      releaseKeys()
      startWave(1)
      setState('playing')
      run()
    },
    // Paused means fully stopped: no frames are drawn, so a paused game costs nothing.
    pause() {
      if (state !== 'playing') return
      releaseKeys()
      setState('paused')
      render()
      halt()
    },
    resume() {
      if (state !== 'paused') return
      setState('playing')
      run()
    },
    // Returns true when the key belongs to the game, so the caller can stop the page from scrolling.
    key(code: string, isDown: boolean) {
      const action = KEY_MAP[code]
      if (!action) return false
      keys[action] = isDown
      return true
    },
    pointer(x: number, y: number, phase: PointerPhase) {
      if (phase === 'up') {
        drag.active = false
        return
      }
      if (state !== 'playing') return
      if (phase === 'down') {
        Object.assign(drag, { active: true, fingerX: x, fingerY: y, shipX: player.x, shipY: player.y })
      }
      if (!drag.active) return
      drag.toX = drag.shipX + (x - drag.fingerX)
      drag.toY = drag.shipY + (y - drag.fingerY)
    },
    // Asleep when the window is minimized or another window has focus: a running game pauses, and the idle starfield
    // stops drawing, so a games window left open in the background uses no CPU.
    setAwake(isAwake: boolean) {
      if (isAwake) {
        if (state !== 'paused') run()
        return
      }
      releaseKeys()
      if (state === 'playing') setState('paused')
      render()
      halt()
    },
    releaseKeys,
    getState: () => state,
    destroy: halt,
  }
}

export type Engine = ReturnType<typeof createEngine>
