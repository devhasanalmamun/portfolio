import { buildPixelSprites, PIXEL_PALETTE } from '@/components/games/pixel-sprites'

// The shooter's pixel art; see pixel-sprites for the format.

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

export type { ISprite } from '@/components/games/pixel-sprites'

export function buildSprites(pixelSize: number, dpr: number) {
  return buildPixelSprites(ART, pixelSize, dpr, PIXEL_PALETTE)
}
