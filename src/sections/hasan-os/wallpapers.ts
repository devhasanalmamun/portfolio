export interface IWallpaper {
  id: string
  name: string
  // null means no image: the plain dotted gradient of .os-wallpaper shows through.
  src: string | null
}

export const WALLPAPERS: IWallpaper[] = [
  { id: 'terrain', name: 'Terrain', src: '/wallpapers/terrain.webp' },
  { id: 'aurora', name: 'Aurora', src: '/wallpapers/aurora.webp' },
  { id: 'dunes', name: 'Dunes', src: '/wallpapers/dunes.webp' },
  { id: 'dusk', name: 'Dusk', src: '/wallpapers/dusk.webp' },
  { id: 'waves', name: 'Waves', src: '/wallpapers/waves.webp' },
  { id: 'synth', name: 'Synthwave', src: '/wallpapers/synth.webp' },
  { id: 'ridges', name: 'Paper Ridges', src: '/wallpapers/ridges.webp' },
  { id: 'tide', name: 'Woodblock Tide', src: '/wallpapers/tide.webp' },
  { id: 'ember', name: 'Watercolour', src: '/wallpapers/ember.webp' },
  { id: 'nebula', name: 'Pixel Galaxy', src: '/wallpapers/nebula.webp' },
  { id: 'moon', name: 'Riso Moon', src: '/wallpapers/moon.webp' },
  { id: 'lowpoly', name: 'Low Poly', src: '/wallpapers/lowpoly.webp' },
  { id: 'contours', name: 'Bauhaus', src: '/wallpapers/contours.webp' },
  { id: 'dots', name: 'Grid dots', src: null },
]

export const DEFAULT_WALLPAPER_ID = 'terrain'
export const WALLPAPER_STORAGE_KEY = 'hasan-os:wallpaper'

const cssValue = (wallpaper: IWallpaper) => (wallpaper.src ? `url(${wallpaper.src})` : 'none')

export function findWallpaper(id: string | null) {
  return WALLPAPERS.find((wallpaper) => wallpaper.id === id) ?? WALLPAPERS[0]
}

// Decoded images kept for the whole visit. Vercel serves public files with max-age=0, so without a live reference the
// browser would revalidate over the network on every switch.
const loaded = new Map<string, { image: HTMLImageElement; ready: Promise<void> }>()

function loadImage(src: string) {
  let entry = loaded.get(src)
  if (!entry) {
    const image = new Image()
    image.src = src
    const ready = image.decode().catch(() => {
      // Failed: forget it so the next attempt retries the request.
      loaded.delete(src)
    })
    entry = { image, ready }
    loaded.set(src, entry)
  }
  return entry.ready
}

// Called when the picker opens, so switching is instant instead of waiting on a download.
export function preloadWallpapers() {
  WALLPAPERS.forEach((wallpaper) => wallpaper.src && loadImage(wallpaper.src))
}

let latestRequest = 0

// Swapping the CSS variable to an image that isn't cached yet blanks the layer until it downloads, so the dotted base
// flashes through. Load and decode first, then swap; a newer pick wins if clicks overlap.
export async function applyWallpaper(id: string) {
  const request = ++latestRequest
  const wallpaper = findWallpaper(id)
  if (wallpaper.src) {
    await loadImage(wallpaper.src)
  }
  if (request === latestRequest) {
    document.documentElement.style.setProperty('--os-wallpaper', cssValue(wallpaper))
  }
}

const cssValues = Object.fromEntries(WALLPAPERS.map((wallpaper) => [wallpaper.id, cssValue(wallpaper)]))

// Inlined into the page so a saved wallpaper is in place before the first paint, instead of the default flashing first.
export const wallpaperBootScript = `try{var v=${JSON.stringify(cssValues)}[localStorage.getItem(${JSON.stringify(
  WALLPAPER_STORAGE_KEY,
)})];if(v)document.documentElement.style.setProperty('--os-wallpaper',v)}catch(e){}`
