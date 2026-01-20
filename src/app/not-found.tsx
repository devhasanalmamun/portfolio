'use client'

import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs'
import SyntaxHighlighter from 'react-syntax-highlighter'
import Image from 'next/image'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const code = `const page = findPage('you-were-looking-for');

if (!page) {
  console.log("Oops! Looks like you took a wrong turn in the codebase.");
  console.log("But hey, since you're here...");
  console.log("🔍 Go back to the homepage and explore more cool stuff!");
  throw new Error("404: PageNotFoundError 😥");
}

/* Suggestions:
  - Check the URL for typos
  - Use the site navigation
  - Or hit CMD+Z in real life 😥
*/

redirect('home');`

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4 py-12">
      <div className="grid grid-cols-12 items-center gap-12">
        <div className="col-span-12 space-y-4 text-center lg:col-span-5 lg:text-right">
          <Badge variant="primary" className="px-4 py-1.5 text-sm">
            ERROR 404
          </Badge>
          <h1 className="text-4xl font-bold text-theme-heading-foreground lg:text-5xl">Page Not Found</h1>
          <div className="relative ml-auto aspect-square w-full max-w-sm">
            <Image
              src="/assets/images/404.png"
              alt="404 Error"
              fill
              className="object-contain drop-shadow-2xl"
              priority
            />
          </div>
        </div>

        <div className="col-span-12 lg:col-span-7">
          <div className="relative overflow-hidden rounded-lg border border-theme-stroke bg-theme-background/50 p-6 shadow-xl">
            <div className="max-h-[500px] overflow-auto rounded">
              <SyntaxHighlighter
                language="react"
                className="custom-scrollbar"
                style={atomOneDark}
                showLineNumbers={true}
                wrapLines={true}
                customStyle={{
                  padding: 0,
                  background: 'transparent',
                  fontSize: '0.875rem',
                  lineHeight: '1.6',
                }}
                lineNumberStyle={{
                  minWidth: '2.5rem',
                  paddingRight: '1.5rem',
                  color: 'var(--color-theme-foreground)',
                  opacity: 0.6,
                }}
                codeTagProps={{
                  style: {
                    fontFamily: 'var(--font-fira-code)',
                  },
                }}
              >
                {code}
              </SyntaxHighlighter>
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-theme-stroke pt-6 sm:flex-row">
              <Button variant="primary" asChild className="w-full sm:w-auto">
                <Link href="/">🔍 Go back home</Link>
              </Button>
              <Button variant="ghost" asChild className="w-full sm:w-auto">
                <Link href="/contact-me">Contact me</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
