// Pixel art as text: each character is one art pixel, '.' is transparent. Drawn once into offscreen canvases at the
// device's pixel density, so a game loop only ever blits finished bitmaps.

export const PIXEL_PALETTE: Record<string, string> = {
  p: '#fea55f', // peach
  c: '#e99287', // coral
  m: '#43d9ad', // mint
  v: '#c98bdf', // violet
  s: '#4d5bce', // sky
  w: '#e5e9f0', // near white
  g: '#607b96', // grey
  d: '#0b1a2c', // dark ink
  b: '#8b5a3c', // brown
}

export interface ISprite {
  // Size on screen in CSS pixels.
  w: number
  h: number
  image: HTMLCanvasElement
  // The same shape in solid white, flashed for a frame when something takes a hit.
  flash: HTMLCanvasElement
}

function paint(rows: readonly string[], scale: number, palette: Record<string, string>, solid?: string) {
  const width = Math.max(...rows.map((row) => row.length))
  const canvas = document.createElement('canvas')
  canvas.width = width * scale
  canvas.height = rows.length * scale
  const ctx = canvas.getContext('2d')!

  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const color = palette[row[x]]
      if (!color) continue
      ctx.fillStyle = solid ?? color
      ctx.fillRect(x * scale, y * scale, scale, scale)
    }
  })

  return { canvas, width, height: rows.length }
}

export function buildPixelSprites<T extends string>(
  art: Record<T, readonly string[]>,
  pixelSize: number,
  dpr: number,
  palette = PIXEL_PALETTE,
) {
  // Whole device pixels per art pixel keeps every edge crisp, even at fractional zoom levels.
  const scale = Math.max(1, Math.round(pixelSize * dpr))
  const sprites = {} as Record<T, ISprite>

  for (const name of Object.keys(art) as T[]) {
    const normal = paint(art[name], scale, palette)
    const flash = paint(art[name], scale, palette, '#ffffff')
    sprites[name] = {
      w: normal.width * pixelSize,
      h: normal.height * pixelSize,
      image: normal.canvas,
      flash: flash.canvas,
    }
  }

  return sprites
}
