// A small syntax highlighter shared by the code games. It knows enough of TS, PHP, Kotlin, SQL and shell to colour
// short snippets the way an editor would.

export type TokenKind = 'plain' | 'keyword' | 'string' | 'number' | 'comment' | 'call' | 'type' | 'punct'

const KEYWORDS = new Set(
  [
    // ts / tsx
    'const let return function export default import from if else await async new throw type interface',
    // php
    'echo foreach as true false null use public private fn',
    // kotlin
    'fun val var data class it',
    // sql
    'select from where order by desc asc limit update set join on group insert into values count',
    // shell
    'git npm npx php',
  ]
    .join(' ')
    .split(' '),
)

const TOKEN =
  /('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`[^`]*`)|(\b\d+(?:\.\d+)?\b)|(@?[A-Za-z_$][\w$]*)|(\s+)|([^\s])/g

// One token kind per character.
export function highlight(code: string): TokenKind[] {
  const kinds: TokenKind[] = new Array(code.length).fill('plain')
  for (const match of code.matchAll(TOKEN)) {
    const [text, str, num, word, , punct] = match
    let kind: TokenKind = 'plain'
    if (str) kind = 'string'
    else if (num) kind = 'number'
    else if (punct) kind = 'punct'
    else if (word) {
      const after = code.slice(match.index + text.length).match(/^\s*(.)/)?.[1]
      if (KEYWORDS.has(word.toLowerCase())) kind = 'keyword'
      else if (after === '(' || after === '{') kind = 'call'
      else if (/^@?[A-Z]/.test(word)) kind = 'type'
    }
    kinds.fill(kind, match.index, match.index + text.length)
  }
  return kinds
}

// Editor colours for each token kind, from the hasan-os palette.
export const KIND_COLORS: Record<TokenKind, string> = {
  plain: 'text-os-fg',
  keyword: 'text-os-violet',
  string: 'text-os-mint',
  number: 'text-os-peach',
  comment: 'text-os-dim',
  call: 'text-[#8b96f0]',
  type: 'text-os-coral',
  punct: 'text-os-fg/70',
}
