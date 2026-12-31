// Pixel art as text: each character is one art pixel, '.' is transparent. Drawn once into offscreen canvases at the
// device's pixel density, so the game loop only ever blits finished bitmaps.

const PALETTE: Record<string, string> = {
  p: '#fea55f', // peach
  c: '#e99287', // coral
  m: '#43d9ad', // mint
  v: '#c98bdf', // violet
  s: '#4d5bce', // sky
  w: '#e5e9f0', // near white
  d: '#0b1a2c', // dark ink
}

const ART = {
  player: [
    '....w....', //
    '....w....',
    '...pwp...',
    '...pdp...',
    '..ppppp..',
    '.ppcwcpp.',
    'ppppppppp',
    'pp.ppp.pp',
    'p...c...p',
  ],
  drone: [
    '...mmm...', //
    '.mmmmmmm.',
    'mmdmmmdmm',
    'mmmmmmmmm',
    '.m.m.m.m.',
    'm.......m',
  ],
  dart: [
    'c.....c', //
    'cc...cc',
    '.ccwcc.',
    '.cdcdc.',
    '..ccc..',
    '..ccc..',
    '...c...',
  ],
  gunship: [
    '..vvvvvvvvv..', //
    '.vvvvvvvvvvv.',
    'vvwvvdddvvwvv',
    'vvvvvvvvvvvvv',
    'vvv.vvvvv.vvv',
    '.v..vvsvv..v.',
    '....vv.vv....',
  ],
  power: [
    '..sss..', //
    '.sswss.',
    'ssswsss',
    'swwwwws',
    'ssswsss',
    '.sswss.',
    '..sss..',
  ],
} as const

export type SpriteName = keyof typeof ART

export interface ISprite {
  // Size on screen in CSS pixels.
  w: number
  h: number
  image: HTMLCanvasElement
  // The same shape in solid white, flashed for a frame when an enemy takes a hit.
  flash: HTMLCanvasElement
}

function paint(rows: readonly string[], scale: number, solid?: string) {
  const width = Math.max(...rows.map((row) => row.length))
  const canvas = document.createElement('canvas')
  canvas.width = width * scale
  canvas.height = rows.length * scale
  const ctx = canvas.getContext('2d')!

  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const color = PALETTE[row[x]]
      if (!color) continue
      ctx.fillStyle = solid ?? color
      ctx.fillRect(x * scale, y * scale, scale, scale)
    }
  })

  return { canvas, width, height: rows.length }
}

export function buildSprites(pixelSize: number, dpr: number) {
  // Whole device pixels per art pixel keeps every edge crisp, even at fractional zoom levels.
  const scale = Math.max(1, Math.round(pixelSize * dpr))
  const sprites = {} as Record<SpriteName, ISprite>

  for (const name of Object.keys(ART) as SpriteName[]) {
    const normal = paint(ART[name], scale)
    const flash = paint(ART[name], scale, '#ffffff')
    sprites[name] = {
      w: normal.width * pixelSize,
      h: normal.height * pixelSize,
      image: normal.canvas,
      flash: flash.canvas,
    }
  }

  return sprites
}
