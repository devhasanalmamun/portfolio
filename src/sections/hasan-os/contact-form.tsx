'use client'

import { FormEvent, useRef, useState } from 'react'

import { EmailActions } from '@/sections/hasan-os/email-options'
import { CONTACT } from '@/sections/hasan-os/os-data'
import { cn } from '@/lib/utils'

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; message: string }

const fieldClassName =
  'w-full bg-transparent text-base text-os-fg lg:text-[13px] placeholder:text-os-dim/70 focus:outline-none disabled:opacity-60'

export default function ContactForm(props: { className?: string }) {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const startedAt = useRef(Date.now())

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))

    setStatus({ kind: 'sending' })
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, startedAt: startedAt.current }),
      })
      const result = (await response.json().catch(() => ({}))) as { error?: string }

      if (!response.ok) {
        setStatus({ kind: 'error', message: result.error ?? 'Could not send right now.' })
        return
      }

      form.reset()
      setStatus({ kind: 'sent' })
    } catch {
      setStatus({ kind: 'error', message: 'You seem to be offline.' })
    }
  }

  if (status.kind === 'sent') {
    return (
      <div className={cn('flex flex-col items-center justify-center gap-3 p-6 text-center', props.className)}>
        <span className="grid size-11 place-items-center rounded-full bg-os-mint/15 text-xl text-os-mint">✓</span>
        <p className="font-os-display text-lg font-bold text-os-fg">Message sent</p>
        <p className="max-w-[280px] text-xs leading-relaxed text-os-dim">
          Thanks for reaching out. Hasan will reply to the email address you gave.
        </p>
        <button
          type="button"
          onClick={() => {
            startedAt.current = Date.now()
            setStatus({ kind: 'idle' })
          }}
          className="mt-1 text-xs text-os-mint underline underline-offset-[3px]"
        >
          send another
        </button>
      </div>
    )
  }

  const isSending = status.kind === 'sending'

  return (
    <form onSubmit={onSubmit} className={cn('flex flex-col', props.className)}>
      <div className="flex items-center gap-3 border-b border-os-line px-4 py-2.5">
        <span className="w-12 flex-none text-xs text-os-dim">To</span>
        <span className="truncate text-[13px] text-os-fg">Hasan Al Mamun &lt;{CONTACT.email}&gt;</span>
      </div>
      <label className="flex items-center gap-3 border-b border-os-line px-4 py-2.5">
        <span className="w-12 flex-none text-xs text-os-dim">Name</span>
        <input
          name="name"
          required
          maxLength={100}
          autoComplete="name"
          placeholder="Your name"
          disabled={isSending}
          className={fieldClassName}
        />
      </label>
      <label className="flex items-center gap-3 border-b border-os-line px-4 py-2.5">
        <span className="w-12 flex-none text-xs text-os-dim">From</span>
        <input
          name="email"
          type="email"
          required
          maxLength={200}
          autoComplete="email"
          placeholder="you@company.com"
          disabled={isSending}
          className={fieldClassName}
        />
      </label>
      {/* Honeypot: hidden from people, filled in by bots. */}
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <textarea
        name="message"
        required
        minLength={10}
        maxLength={5000}
        placeholder="Hi Hasan, we're hiring for…"
        disabled={isSending}
        className={cn(fieldClassName, 'min-h-[120px] flex-1 resize-none px-4 py-3 leading-relaxed')}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-os-line px-4 py-3">
        <p className="text-[11px] text-os-dim" role="status">
          {status.kind === 'error' ? (
            <span className="text-os-coral">
              {status.message} Try again or email directly: <EmailActions />
            </span>
          ) : (
            <>
              or email directly: <EmailActions />
            </>
          )}
        </p>
        <button
          type="submit"
          disabled={isSending}
          className="ml-auto rounded-lg bg-os-mint px-4 py-2 text-xs font-semibold text-[#04131f] transition-colors hover:bg-os-peach disabled:opacity-60"
        >
          {isSending ? 'Sending…' : 'Send message'}
        </button>
      </div>
    </form>
  )
}
