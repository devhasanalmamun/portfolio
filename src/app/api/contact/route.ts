import { NextResponse } from 'next/server'

import { CONTACT } from '@/sections/hasan-os/os-data'

const LIMITS = { name: 100, email: 200, message: 5000 }
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Humans take a few seconds to fill the form; instant submissions are almost always bots.
const MIN_FILL_MS = 3000

interface IContactBody {
  name?: unknown
  email?: unknown
  message?: unknown
  company?: unknown
  startedAt?: unknown
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return NextResponse.json({ error: 'Email is not configured.' }, { status: 503 })

  let body: IContactBody
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const name = text(body.name)
  const email = text(body.email)
  const message = text(body.message)
  const startedAt = typeof body.startedAt === 'number' ? body.startedAt : 0

  // Honeypot filled or submitted too fast: pretend it worked so bots don't retry.
  if (text(body.company) || Date.now() - startedAt < MIN_FILL_MS) return NextResponse.json({ ok: true })

  if (!name || name.length > LIMITS.name) return NextResponse.json({ error: 'Please add your name.' }, { status: 400 })
  if (!EMAIL_PATTERN.test(email) || email.length > LIMITS.email) {
    return NextResponse.json({ error: 'Please use a valid email address.' }, { status: 400 })
  }
  if (message.length < 10 || message.length > LIMITS.message) {
    return NextResponse.json({ error: 'Message should be 10 to 5000 characters.' }, { status: 400 })
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      // resend.dev is Resend's shared sender; it can only deliver to the Resend account's own address.
      from: 'Portfolio contact <onboarding@resend.dev>',
      to: [CONTACT.email],
      reply_to: email,
      subject: `Portfolio message from ${name}`,
      text: `${message}\n\n— ${name} <${email}>\nSent from the portfolio contact form.`,
    }),
  })

  if (!response.ok) {
    console.error('Resend error', response.status, await response.text())
    return NextResponse.json({ error: 'Could not send right now.' }, { status: 502 })
  }

  return NextResponse.json({ ok: true })
}
