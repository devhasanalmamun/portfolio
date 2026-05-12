'use client'

import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs'
import SyntaxHighlighter from 'react-syntax-highlighter'
import { ArrowUpRight, DownloadIcon } from 'lucide-react'
import Link from 'next/link'

import { useIsMobile } from '@/hooks/use-is-mobile'
import SnakeGame from '@/components/snake-game/snake-game'
import { GameKey, IGameLeaderboard } from '@/types/games'
import Typewriter from '@/components/ui/typewriter'
import { Button } from '@/components/ui/button'

const sequences = [
  'Web Developer',
  'Web Designer',
  'React Developer',
  'Next.js Developer',
  'JS/TS Developer',
  'Laravel Developer',
  'HTML Developer',
  'CSS Developer',
]

const metaItems = [
  { label: 'Experience', value: '2+ yrs' },
  { label: 'Stack', value: 'Full-stack' },
  { label: 'Location', value: 'Dhaka, BD' },
  { label: 'Status', value: 'Open to roles' },
]

interface IProps {
  gameKey: GameKey
  initalTop5: IGameLeaderboard[]
  initialLeaderboard: IGameLeaderboard[]
  initialHasMore: boolean
}

export default function HomeHeroSection(props: IProps) {
  const isMobile = useIsMobile()

  return (
    <div className="relative grid h-full grid-cols-1 items-center gap-10 xl:grid-cols-[1.05fr_1fr] xl:gap-16">
      {/* Corner viewfinder brackets */}
      <CornerBrackets />

      <div className="relative z-10">
        {/* Status strip */}
        <div className="mb-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs tracking-wide text-theme-foreground-muted uppercase">
          <span className="flex items-center gap-2">
            <span className="status-dot inline-block size-1.5 rounded-full bg-accent-sage" />
            <span className="text-accent-sage">Available</span>
          </span>
          <span className="hidden text-theme-stroke-strong sm:inline">/</span>
          <span>Dhaka · GMT+6</span>
          <span className="hidden text-theme-stroke-strong sm:inline">/</span>
          <span>Portfolio · v3.0</span>
        </div>

        {/* Eyebrow */}
        <div className="mb-3 flex items-center gap-3 text-sm">
          <span className="h-px w-8 bg-primary/60" />
          <span className="text-theme-foreground">Hello, I&apos;m</span>
        </div>

        {/* Name — single-line modern grotesk display */}
        <h1
          className="mb-5 font-bricolage text-4xl leading-[1] font-bold tracking-[-0.04em] whitespace-nowrap text-theme-heading-foreground sm:text-6xl xl:text-7xl"
          style={{ fontStretch: '85%' }}
        >
          Hasan Al Mamun<span aria-hidden className="text-primary">.</span>
        </h1>

        {/* Role typewriter */}
        <div className="mb-9 flex min-h-7 items-center gap-3 text-base whitespace-nowrap sm:text-xl">
          <span className="text-accent-cobalt/70">{'>'}</span>
          <span className="text-accent-cobalt">
            <Typewriter sequences={sequences} baseText="I'm " />
          </span>
        </div>

        {/* CTAs */}
        <div className="mb-10 flex flex-wrap items-center gap-3">
          <Button variant="primary" asChild>
            <a href="/assets/files/cv-hasan-al-mamun.pdf" target="_blank" rel="noopener noreferrer" download>
              <DownloadIcon /> Download CV
            </a>
          </Button>

          <Button variant="ghost" asChild>
            <Link href="/contact-me">
              Get in touch <ArrowUpRight />
            </Link>
          </Button>
        </div>

        {/* Metadata table — small caps style, with hairlines */}
        <dl className="mb-10 grid max-w-xl grid-cols-2 gap-px overflow-hidden rounded-md border border-theme-stroke bg-theme-stroke sm:grid-cols-4">
          {metaItems.map((item) => (
            <div key={item.label} className="bg-theme-background px-3 py-3">
              <dt className="text-[10px] tracking-[0.18em] text-theme-foreground-muted uppercase">{item.label}</dt>
              <dd className="mt-1 text-sm text-theme-heading-foreground">{item.value}</dd>
            </div>
          ))}
        </dl>

        {/* Github line — preserved but refined */}
        <div className="space-y-2">
          <p className="text-xs tracking-wide text-theme-foreground-muted">
            <span className="text-primary/70">//</span> find my profile on github
          </p>

          <Link
            href="https://github.com/devhasanalmamun"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 transition-opacity hover:opacity-90"
          >
            <SyntaxHighlighter
              language="javascript"
              style={atomOneDark}
              customStyle={{ padding: 0, background: 'transparent', display: 'inline-block', fontSize: '0.95em' }}
              codeTagProps={{
                style: {
                  fontFamily: 'var(--font-fira-code)',
                },
              }}
            >
              {!isMobile
                ? `const github = "https://github.com/devhasanalmamun"`
                : `const github = "@devhasanalmamun"`}
            </SyntaxHighlighter>
            <ArrowUpRight className="size-3.5 text-primary opacity-0 transition-opacity group-hover:opacity-100" />
          </Link>
        </div>
      </div>

      <div className="relative z-10 hidden justify-self-end xl:block">
        <SnakeGame
          gameKey={props.gameKey}
          initialTop5={props.initalTop5}
          initialLeaderboard={props.initialLeaderboard}
          initialHasMore={props.initialHasMore}
        />
      </div>
    </div>
  )
}

function CornerBrackets() {
  const base = 'pointer-events-none absolute z-0 h-5 w-5 border-primary/35'
  return (
    <>
      <span className={`${base} top-8 left-0 border-t border-l`} />
      <span className={`${base} top-8 right-0 border-t border-r`} />
      <span className={`${base} bottom-8 left-0 border-b border-l`} />
      <span className={`${base} right-0 bottom-8 border-r border-b`} />
    </>
  )
}
