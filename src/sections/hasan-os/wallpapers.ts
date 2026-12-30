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

export function applyWallpaper(id: string) {
  document.documentElement.style.setProperty('--os-wallpaper', cssValue(findWallpaper(id)))
}

const cssValues = Object.fromEntries(WALLPAPERS.map((wallpaper) => [wallpaper.id, cssValue(wallpaper)]))

// Inlined into the page so a saved wallpaper is in place before the first paint, instead of the default flashing first.
export const wallpaperBootScript = `try{var v=${JSON.stringify(cssValues)}[localStorage.getItem(${JSON.stringify(
  WALLPAPER_STORAGE_KEY,
)})];if(v)document.documentElement.style.setProperty('--os-wallpaper',v)}catch(e){}`
