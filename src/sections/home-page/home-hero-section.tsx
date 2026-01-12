import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs'
import SyntaxHighlighter from 'react-syntax-highlighter'
import { DownloadIcon } from 'lucide-react'
import Link from 'next/link'

import Typewriter from '@/components/ui/typewriter'
import { Button } from '@/components/ui/button'
import Heading from '@/components/ui/heading'

const sequences = [
  'Web Developer',
  'Web Designer',
  'React Developer',
  'Next.js Developer',
  'Laravel Developer',
  'Tailwind CSS Developer',
  'TypeScript Developer',
  'JavaScript Developer',
  'HTML Developer',
  'CSS Developer',
]

export default function HomeHeroSection() {
  return (
    <div className="grid h-full grid-cols-12 items-center">
      <div className="col-span-6">
        <div className="mb-16">
          <p className="mb-1 text-lg">Hello all, I'm</p>
          <Heading variant="h1" className="mb-2">
            Hasan Al Mamun
          </Heading>
          <Heading variant="h4" className="text-indigo-500">
            &gt; <Typewriter sequences={sequences} baseText="I'm a " />
          </Heading>

          <Button className="mt-8" variant="primary" asChild>
            <Link href="/assets/files/cv-hasan-al-mamun.pdf" target="_blank">
              <DownloadIcon /> Download My CV
            </Link>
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
              {`const github = "https://github.com/devhasanalmamun"`}
            </SyntaxHighlighter>
          </Link>
        </div>
      </div>

      <div className="col-span-6 justify-self-end">
        <Heading variant="h1" className="mb-2">
          Hasan Al Mamun
        </Heading>
      </div>
    </div>
  )
}
