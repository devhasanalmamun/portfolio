'use client'

import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs'
import SyntaxHighlighter from 'react-syntax-highlighter'

const codeSnippet = `const draw = (timestamp?: number) => {
  ctx.clearRect(0, 0, WIDTH, HEIGHT)

  // Interpolation factor (0 -> 1)
  const elapsed = timestamp! - props.lastTick
  const alpha = Math.min(elapsed / SNAKE_SPEED, 1)

  // Draw snake with interpolation
  props.snake.forEach((segment, i) => {
    const prev = props.previousSnake[i] ?? segment

    const x = lerp(prev.x, segment.x, alpha)
    const y = lerp(prev.y, segment.y, alpha)

    ctx.fillStyle = i === 0 ? 'green' : 'lightgreen'
    ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
  })

  animationId = requestAnimationFrame(draw)
}`

export default function AboutPageCodeSnippet() {
  return (
    <div className="mx-auto flex h-full max-w-xs flex-col justify-center py-4 sm:max-w-xl md:max-w-full md:px-6">
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-gray-600 to-gray-800">
          <span className="text-sm font-semibold text-white">H</span>
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-indigo-500">@devhasanalmamun</span>
          <span className="text-xs text-theme-foreground">Created 1 months ago</span>
        </div>
      </div>

      <SyntaxHighlighter
        className="custom-scrollbar"
        language="typescript"
        style={atomOneDark}
        customStyle={{
          padding: '1rem',
          background: 'var(--color-theme-backdrop)',
          fontSize: '0.875rem',
          lineHeight: '1.6',
          borderRadius: '0.5rem',
        }}
        showLineNumbers={false}
        wrapLines={true}
        codeTagProps={{
          style: {
            fontFamily: 'var(--font-fira-code)',
          },
        }}
      >
        {codeSnippet}
      </SyntaxHighlighter>
    </div>
  )
}
