import {
  Bot,
  Braces,
  Bug,
  Cloud,
  Coffee,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Layers,
  Lock,
  LucideIcon,
  Package,
  Rocket,
  Smartphone,
  Terminal,
  Zap,
} from 'lucide-react'

export const COLS = 4
export const ROWS = 5
export const PAIRS = (COLS * ROWS) / 2

// A pair shares an icon and a colour. Colours repeat across icons, so colour alone never gives a pair away.
export const FACES: { icon: LucideIcon; color: string }[] = [
  { icon: Terminal, color: 'text-os-mint' },
  { icon: GitBranch, color: 'text-os-peach' },
  { icon: Database, color: 'text-os-sky' },
  { icon: Braces, color: 'text-os-violet' },
  { icon: Bug, color: 'text-os-coral' },
  { icon: Cpu, color: 'text-os-mint' },
  { icon: Smartphone, color: 'text-os-peach' },
  { icon: Globe, color: 'text-os-sky' },
  { icon: Coffee, color: 'text-os-coral' },
  { icon: Rocket, color: 'text-os-violet' },
  { icon: Zap, color: 'text-os-peach' },
  { icon: Cloud, color: 'text-os-fg' },
  { icon: Lock, color: 'text-os-coral' },
  { icon: Package, color: 'text-os-mint' },
  { icon: Bot, color: 'text-os-violet' },
  { icon: Layers, color: 'text-os-sky' },
]

export type CardState = 'down' | 'up' | 'matched'

export interface ICard {
  // Unique per deal, so React remounts the cards (and replays the deal-in) on every new board.
  id: string
  face: number
  state: CardState
}

function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}

let deals = 0

// Each board draws a fresh set of faces from the pool, so later rounds don't repeat the last layout.
export function deal(): ICard[] {
  deals += 1
  const faces = shuffle(FACES.map((_, index) => index)).slice(0, PAIRS)
  return shuffle([...faces, ...faces]).map((face, index) => ({ id: `${deals}-${index}`, face, state: 'down' }))
}
