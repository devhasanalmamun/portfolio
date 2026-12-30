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
  { id: 'dots', name: 'Grid dots', src: null },
]

export const DEFAULT_WALLPAPER_ID = 'terrain'
export const WALLPAPER_STORAGE_KEY = 'hasan-os:wallpaper'

const cssValue = (wallpaper: IWallpaper) => (wallpaper.src ? `url(${wallpaper.src})` : 'none')

export function findWallpaper(id: string | null) {
  return WALLPAPERS.find((wallpaper) => wallpaper.id === id) ?? WALLPAPERS[0]
}

let latestRequest = 0

// Swapping the CSS variable to an image that isn't cached yet blanks the layer until it downloads, so the dotted base
// flashes through. Load and decode first, then swap; a newer pick wins if clicks overlap.
export async function applyWallpaper(id: string) {
  const request = ++latestRequest
  const wallpaper = findWallpaper(id)
  if (wallpaper.src) {
    const image = new Image()
    image.src = wallpaper.src
    try {
      await image.decode()
    } catch {
      // Failed to load: set it anyway so the browser can retry the request itself.
    }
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
