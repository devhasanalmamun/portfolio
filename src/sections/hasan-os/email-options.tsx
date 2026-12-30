'use client'

import { useEffect, useState } from 'react'

import { CONTACT, EMAIL_LINKS } from '@/sections/hasan-os/os-data'

function useCopyEmail() {
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    if (!isCopied) return
    const timeout = setTimeout(() => setIsCopied(false), 1800)
    return () => clearTimeout(timeout)
  }, [isCopied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email)
      setIsCopied(true)
    } catch {
      // Clipboard can be blocked; the address stays visible so it can still be copied by hand.
    }
  }

  return { isCopied, copy }
}

function externalProps(href: string) {
  return href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' }
}

export function EmailActions() {
  const { isCopied, copy } = useCopyEmail()

  return (
    <span className="inline-flex flex-wrap gap-x-3">
      <button type="button" onClick={copy} className="text-os-mint underline underline-offset-[3px]">
        {isCopied ? 'copied ✓' : 'copy'}
      </button>
      {EMAIL_LINKS.map((link) => (
        <a
          key={link.label}
          href={link.href}
          {...externalProps(link.href)}
          className="text-os-mint underline underline-offset-[3px]"
        >
          {link.label.toLowerCase()}
        </a>
      ))}
    </span>
  )
}
