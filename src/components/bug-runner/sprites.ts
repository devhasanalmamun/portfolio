import { buildPixelSprites } from '@/components/games/pixel-sprites'

// Bug Runner's pixel art; see pixel-sprites for the format. Two frames where something animates.
const ART = {
  runA: [
    '....w....', //
    '....g....',
    '.ppppppp.',
    '.pwdpwdp.',
    '.ppppppp.',
    '..ggggg..',
    '.ppppppp.',
    'p.ppppp.p',
    '..ppppp..',
    '..p...p..',
    '.pp...pp.',
  ],
  runB: [
    '....w....', //
    '....g....',
    '.ppppppp.',
    '.pwdpwdp.',
    '.ppppppp.',
    '..ggggg..',
    '.ppppppp.',
    'p.ppppp.p',
    '..ppppp..',
    '...p.p...',
    '...pp.p..',
  ],
  jump: [
    '....w....', //
    '....g....',
    '.ppppppp.',
    '.pwdpwdp.',
    '.ppppppp.',
    'p.ggggg.p',
    '.ppppppp.',
    '..ppppp..',
    '..ppppp..',
    '.pp...pp.',
    '.........',
  ],
  duck: [
    '.........w', //
    '..ppppppp.',
    '.ppwdpwdp.',
    '.ppppppppp',
    'p.ggggggp.',
    '.ppppppp..',
    '.p.....p..',
  ],
  bugA: [
    '.c...c.', //
    '..c.c..',
    '.ccccc.',
    'ccdcdcc',
    'ccccccc',
    'c.c.c.c',
  ],
  bugB: [
    '.c...c.', //
    '..c.c..',
    '.ccccc.',
    'ccdcdcc',
    'ccccccc',
    '.c.c.c.',
  ],
  block: [
    'ccccccc', //
    'cdddddc',
    'cddwddc',
    'cddwddc',
    'cddwddc',
    'cddwddc',
    'cdddddc',
    'cddwddc',
    'cdddddc',
    'ccccccc',
  ],
  flyA: [
    'v.......v', //
    'vv.....vv',
    '.vvvdvvv.',
    '..vvvvv..',
    '...v.v...',
  ],
  flyB: [
    '.........', //
    '...v.v...',
    '.vvvdvvv.',
    'vvvvvvvvv',
    'v..v.v..v',
  ],
  coffee: [
    '..w.w.', //
    '.w.w..',
    'ggggg.',
    'gbbbgg',
    'gbbbg.',
    'gbbbgg',
    '.ggg..',
  ],
} as const

export type RunnerSprite = keyof typeof ART

export function buildRunnerSprites(pixelSize: number, dpr: number) {
  return buildPixelSprites(ART, pixelSize, dpr)
}
