'use client'

import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs'
import SyntaxHighlighter from 'react-syntax-highlighter'
import { useIsMobile } from '@/hooks/use-is-mobile'
import { DownloadIcon } from 'lucide-react'
import Link from 'next/link'

import SnakeGame from '@/components/snake-game/snake-game'
import { GameKey, IGameLeaderboard } from '@/types/games'
import Typewriter from '@/components/ui/typewriter'
import { Button } from '@/components/ui/button'
import Heading from '@/components/ui/heading'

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

interface IProps {
  gameKey: GameKey
  initalTop5: IGameLeaderboard[]
  initialLeaderboard: IGameLeaderboard[]
  initialHasMore: boolean
}

export default function HomeHeroSection(props: IProps) {
  const isMobile = useIsMobile()

  return (
    <div className="grid h-full grid-cols-1 items-center xl:grid-cols-2">
      <div>
        <div className="mb-8 md:mb-16">
          <p className="mb-1 text-base md:text-lg">Hello all, I'm</p>
          <Heading variant={isMobile ? 'h3' : 'h1'} className="mb-2">
            Hasan Al Mamun
          </Heading>

          <Heading variant={isMobile ? 'h6' : 'h4'} className="text-indigo-500">
            &gt; <Typewriter sequences={sequences} baseText="I'm a " />
          </Heading>

          <Button className="mt-8" variant="primary" asChild>
            <a href="/assets/files/cv-hasan-al-mamun.pdf" target="_blank" rel="noopener noreferrer" download>
              <DownloadIcon /> Download My CV
            </a>
          </Button>
        </div>

        <div className="space-y-2">
          <p>// find my profile on Github:</p>

          <Link
            href="https://github.com/devhasanalmamun"
            target="_blank"
            rel="noopener noreferrer"
            className="cursor-pointer transition-opacity hover:opacity-90"
          >
            <SyntaxHighlighter
              language="react"
              style={atomOneDark}
              customStyle={{ padding: 0, background: 'transparent', display: 'inline-block' }}
              codeTagProps={{
                style: {
                  fontFamily: 'var(--font-fira-code)',
                },
              }}
            >
              {!isMobile ? `const github = "https://github.com/devhasanalmamun"` : `const github = "@devhasanalmamun"`}
            </SyntaxHighlighter>
          </Link>
        </div>
      </div>

      <div className="hidden justify-self-end xl:block">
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
