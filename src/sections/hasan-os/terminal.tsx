'use client'

import { KeyboardEvent, ReactNode, useCallback, useEffect, useRef, useState } from 'react'

import { apps, CONTACT, findApp, findSite, sites } from '@/sections/hasan-os/os-data'
import { useOs } from '@/sections/hasan-os/os-context'
import { EmailActions } from '@/sections/hasan-os/email-options'
import { cn } from '@/lib/utils'

interface IProps {
  variant: 'desktop' | 'mobile'
  className?: string
}

interface ILine {
  id: number
  node: ReactNode
}

const HINTS = ['apps', 'web', 'open fitburn', 'stack', 'sudo hire-me']
const COMMAND_NAMES = [
  'help',
  'whoami',
  'apps',
  'web',
  'stack',
  'about',
  'cv',
  'contact',
  'games',
  'snake',
  'shooter',
  'memory',
  'runner',
  'breaker',
  'sweeper',
  'typer',
  'merge',
  'ls',
  'clear',
  'sudo hire-me',
]

const K = (props: { children: ReactNode }) => <span className="text-os-peach">{props.children}</span>
const D = (props: { children: ReactNode }) => <span className="text-os-dim">{props.children}</span>
const M = (props: { children: ReactNode }) => <span className="text-os-mint">{props.children}</span>
const E = (props: { children: ReactNode }) => <span className="text-os-coral">{props.children}</span>

const Prompt = () => (
  <span className="text-os-mint">
    hasan@dhaka <span className="text-os-peach">~</span> ${' '}
  </span>
)

export default function Terminal(props: IProps) {
  const { openWindow, openApp, showSite, openGame, openMobileGame } = useOs()
  const [lines, setLines] = useState<ILine[]>([])
  const [input, setInput] = useState('')
  const [isBooting, setIsBooting] = useState(true)
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(0)
  const lineId = useRef(0)
  const outputRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const print = useCallback((node: ReactNode) => {
    lineId.current += 1
    const id = lineId.current
    setLines((current) => [...current, { id, node }])
  }, [])

  const reveal = useCallback(
    (id: string) => {
      if (props.variant === 'mobile')
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    },
    [props.variant],
  )

  const run = useCallback(
    (raw: string) => {
      const command = raw.trim()
      print(
        <>
          <Prompt />
          <span className="text-os-fg">{command}</span>
        </>,
      )

      if (!command) return

      const Link = (linkProps: { cmd: string; children: ReactNode }) => (
        <button
          type="button"
          onClick={() => run(linkProps.cmd)}
          className="text-os-mint underline underline-offset-[3px] hover:text-os-peach"
        >
          {linkProps.children}
        </button>
      )

      if (command.startsWith('open ')) {
        const query = command.slice(5)
        const app = findApp(query)
        const site = findSite(query)

        if (app) {
          openApp(app.id)
          reveal('phone')
          return print(
            <>
              <D>opening</D> <M>{app.title}</M> <D>on the phone →</D>
            </>,
          )
        }

        if (site) {
          showSite(site.id)
          reveal('web-work')
          return print(
            <>
              <D>opening</D> <M>{site.host}</M> <D>in the browser</D>
            </>,
          )
        }

        return print(
          <>
            <E>open: nothing called &quot;{query}&quot;. try</E> <Link cmd="apps">apps</Link> <E>or</E>{' '}
            <Link cmd="web">web</Link>
          </>,
        )
      }

      switch (command) {
        case 'help':
          return print(
            <div className="grid grid-cols-[auto_1fr] gap-x-4 sm:grid-cols-[auto_1fr_auto_1fr]">
              {[
                ['whoami', 'who is this'],
                ['apps', 'android apps on Play'],
                ['web', 'web projects'],
                ['open <name>', 'open an app or site'],
                ['stack', 'tools I use'],
                ['about', 'the short bio'],
                ['cv', 'download CV'],
                ['contact', 'ways to reach me'],
                ['games', 'eight arcade games'],
                ['clear', 'clear the screen'],
              ].map(([name, text]) => (
                <span key={name} className="contents">
                  <K>{name}</K>
                  <D>{text}</D>
                </span>
              ))}
            </div>,
          )
        case 'whoami':
          return print(
            <>
              <M>Hasan Al Mamun</M> — full-stack engineer, front-end at heart.
              <br />
              Web platforms in <K>React · Next.js · Laravel</K>, AI features with <K>RAG</K>, and native Android in{' '}
              <K>Kotlin</K>.
              <br />
              <D>
                {apps.length} apps live on Google Play · {sites.length} web products shipped
              </D>
            </>,
          )
        case 'apps':
          return print(
            <>
              {apps.map((app, index) => (
                <div key={app.id} className="flex gap-3">
                  <D>{String(index + 1).padStart(2, '0')}</D>
                  <span className="w-24 shrink-0">
                    <Link cmd={`open ${app.id}`}>{app.title}</Link>
                  </span>
                  <span className="truncate text-os-dim">{app.packageId}</span>
                </div>
              ))}
              <D>tip: click a name, or tap the app on the phone</D>
            </>,
          )
        case 'web':
          return print(
            <>
              {sites.map((site, index) => (
                <div key={site.id} className="flex gap-3">
                  <D>{String(index + 1).padStart(2, '0')}</D>
                  <span className="w-24 shrink-0">
                    <Link cmd={`open ${site.id}`}>{site.title}</Link>
                  </span>
                  <span className="truncate text-os-dim">{site.host}</span>
                </div>
              ))}
            </>,
          )
        case 'stack':
          return print(
            <div className="grid grid-cols-[auto_1fr] gap-x-4">
              <K>front</K>
              <span>React, Next.js, TypeScript, Tailwind, Framer Motion</span>
              <K>back</K>
              <span>Laravel, Inertia.js, MySQL, REST</span>
              <K>ai</K>
              <span>RAG-powered chatbots, AI chatbot integration</span>
              <K>mobile</K>
              <span>Kotlin, Jetpack Compose, Kotlin Multiplatform, Room, SQLDelight</span>
              <K>ship</K>
              <span>Git, CI, Google Play Console, Vercel</span>
            </div>,
          )
        case 'about':
          if (props.variant === 'desktop') openWindow('editor')
          reveal('about')
          return print(<D>opened about.ts</D>)
        case 'cv':
          window.open(CONTACT.cv, '_blank', 'noopener')
          return print(<D>downloading cv-hasan-al-mamun.pdf…</D>)
        case 'contact':
          return print(
            <div className="grid grid-cols-[auto_1fr] gap-x-4">
              <K>email</K>
              <span>
                {CONTACT.email} <EmailActions />
              </span>
              <K>github</K>
              <a
                className="text-os-mint underline underline-offset-[3px]"
                href={CONTACT.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                github.com/devhasanalmamun
              </a>
              <K>linkedin</K>
              <a
                className="text-os-mint underline underline-offset-[3px]"
                href={CONTACT.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                in/nullishcoalesce
              </a>
              <K>whatsapp</K>
              <a
                className="text-os-mint underline underline-offset-[3px]"
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
              >
                {CONTACT.whatsappLabel}
              </a>
            </div>,
          )
        case 'games':
        case 'snake':
        case 'shooter':
        case 'memory':
        case 'runner':
        case 'breaker':
        case 'sweeper':
        case 'typer':
        case 'merge': {
          if (props.variant === 'mobile') {
            if (command === 'typer') return print(<D>typer.exe needs a real keyboard. try it on a laptop.</D>)
            openMobileGame(command === 'games' ? null : command)
            reveal('games')
            return print(<D>{command === 'games' ? 'opening games/… tap one to play' : `opening ${command}.exe…`}</D>)
          }
          if (command === 'games') {
            openGame(null)
            return print(
              <D>
                opening games/… eight games inside, or type one: snake, shooter, memory, runner, breaker, sweeper,
                typer, merge
              </D>,
            )
          }
          openGame(command)
          return print(
            <D>
              {
                {
                  snake: 'launching snake.exe… arrow keys to steer, Enter to start',
                  shooter: 'launching shooter.exe… arrows to fly, Space to fire, Enter to start',
                  memory: 'launching memory.exe… click or use arrows + Space to flip, Enter to start',
                  runner: 'launching runner.exe… Space to jump, ↓ to duck, Enter to start',
                  breaker: 'launching breaker.exe… mouse or arrows to move, Space to launch, Enter to start',
                  sweeper: 'launching sweeper.exe… click to open, right-click to flag, Enter to start',
                  typer: 'launching typer.exe… type the code as shown, Enter to start, Esc to pause',
                  merge: 'launching merge.exe… ↑ keeps ours, ↓ keeps theirs, Enter to start',
                }[command]
              }
            </D>,
          )
        }
        case 'ls':
          return print(
            <>
              <span className="text-os-violet">android/</span> <span className="text-os-violet">web-work/</span>{' '}
              {/* The wallpapers folder only exists on the desktop layout. */}
              {props.variant === 'desktop' && <span className="text-os-violet">wallpapers/ </span>}
              <span className="text-os-violet">games/</span> about.ts cv.pdf
            </>,
          )
        case 'clear':
          return setLines([])
        case 'sudo hire-me':
          if (props.variant === 'desktop') openWindow('mail')
          reveal('contact')
          return print(
            <>
              <M>[sudo] password for recruiter: ********</M>
              <br />
              access granted. opened a new message to Hasan ✉
            </>,
          )
        default:
          return print(
            <>
              <E>zsh: command not found: {command}</E> <D>— type</D> <Link cmd="help">help</Link>
            </>,
          )
      }
    },
    [openApp, openGame, openMobileGame, openWindow, print, props.variant, reveal, showSite],
  )

  // Boot: type a couple of commands so the first screen already says who this is.
  useEffect(() => {
    let cancelled = false
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

    async function typeCommand(command: string) {
      for (let index = 1; index <= command.length; index++) {
        if (cancelled) return
        setInput(command.slice(0, index))
        await wait(45 + Math.random() * 45)
      }
      await wait(150)
      if (cancelled) return
      setInput('')
      run(command)
    }

    async function boot() {
      print(<D>hasan-os 4.0 — last login: today on ttys001</D>)
      await wait(400)
      await typeCommand('whoami')
      await wait(450)
      await typeCommand('ls')
      if (cancelled) return
      print(
        <>
          <D>type</D>{' '}
          <button type="button" onClick={() => run('help')} className="text-os-mint underline underline-offset-[3px]">
            help
          </button>{' '}
          <D>or tap an app on the phone</D>
        </>,
      )
      setIsBooting(false)
      if (props.variant === 'desktop') inputRef.current?.focus({ preventScroll: true })
    }

    boot()

    return () => {
      cancelled = true
    }
    // Boot runs once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight })
  }, [lines, input])

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      if (input.trim()) {
        setHistory((current) => [...current, input])
        setHistoryIndex(history.length + 1)
      }
      run(input)
      setInput('')
    }

    if (event.key === 'ArrowUp' && historyIndex > 0) {
      event.preventDefault()
      setInput(history[historyIndex - 1])
      setHistoryIndex(historyIndex - 1)
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      const next = Math.min(history.length, historyIndex + 1)
      setInput(history[next] ?? '')
      setHistoryIndex(next)
    }

    if (event.key === 'Tab') {
      event.preventDefault()
      const candidates = [
        ...COMMAND_NAMES,
        ...apps.map((app) => `open ${app.id}`),
        ...sites.map((site) => `open ${site.id}`),
      ]
      const match = candidates.find((candidate) => candidate.startsWith(input))
      if (match) setInput(match)
    }
  }

  return (
    <div className={cn('flex h-full flex-col', props.className)}>
      <div
        ref={outputRef}
        onClick={() => inputRef.current?.focus({ preventScroll: true })}
        className="custom-scrollbar flex-1 cursor-text overflow-y-auto px-4 py-3.5 text-[13px] leading-[1.65] text-[#B7C3D0]"
      >
        {lines.map((line) => (
          <div key={line.id} className="break-words whitespace-pre-wrap">
            {line.node}
          </div>
        ))}
        <label className="flex gap-2">
          <Prompt />
          <span className="sr-only">Terminal command</span>
          <input
            ref={inputRef}
            value={input}
            readOnly={isBooting}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-os-fg caret-os-peach outline-none"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-os-line px-4 py-2 text-[11px] text-os-dim">
        try:
        {HINTS.map((hint) => (
          <button
            key={hint}
            type="button"
            onClick={() => run(hint)}
            className="rounded-md border border-os-line bg-os-win2 px-2 py-[3px] text-os-fg transition-colors hover:border-os-peach hover:text-os-peach"
          >
            {hint}
          </button>
        ))}
      </div>
    </div>
  )
}
