'use client'

import { Github } from 'lucide-react'

import { apps, CONTACT, sites } from '@/sections/hasan-os/os-data'
import BrowserContent from '@/sections/hasan-os/browser-content'
import PhoneScreen from '@/sections/hasan-os/phone-screen'
import AboutCode from '@/sections/hasan-os/about-code'
import ContactForm from '@/sections/hasan-os/contact-form'
import MobileGames from '@/sections/hasan-os/mobile-games'
import Terminal from '@/sections/hasan-os/terminal'

function Panel(props: { id: string; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section
      id={props.id}
      aria-label={props.title}
      className="scroll-mt-4 overflow-hidden rounded-xl border border-os-line bg-os-win shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)]"
    >
      <div className="flex h-9 items-center gap-2.5 border-b border-os-line bg-os-bar px-3">
        <span className="flex gap-[7px]">
          <i className="size-3 rounded-full bg-[#ff5f57]" />
          <i className="size-3 rounded-full bg-[#febc2e]" />
          <i className="size-3 rounded-full bg-[#28c840]" />
        </span>
        <p className="mr-12 flex-1 truncate text-center text-xs text-os-dim">{props.title}</p>
      </div>
      <div className={props.className}>{props.children}</div>
    </section>
  )
}

export default function HasanOsMobile() {
  return (
    <div className="os-wallpaper min-h-dvh px-4 pt-6 pb-12 lg:hidden">
      <header className="mb-6">
        <p className="mb-2 flex items-center gap-2 text-xs text-os-mint">
          <i className="os-live-dot size-2 rounded-full bg-os-mint" /> open to roles · Dhaka, GMT+6
        </p>
        <h1 className="font-os-display text-[clamp(48px,15vw,84px)] leading-[0.86] font-extrabold tracking-[-0.03em] text-os-fg">
          Hasan
          <br />
          Al Mamun<span className="text-os-peach">.</span>
        </h1>
        <p className="mt-3 text-[13px] text-[#9fb2c6]">
          Full-stack engineer · <span className="text-os-mint">React · Laravel · RAG / AI · Kotlin</span>
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5 text-xs">
          <a href="#contact" className="rounded-lg bg-os-mint px-4 py-2.5 font-semibold text-[#04131f]">
            Email Hasan
          </a>
          <a
            href={CONTACT.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-[#25d366] px-4 py-2.5 font-semibold text-[#04131f]"
          >
            WhatsApp
          </a>
          <a
            href={CONTACT.cv}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-os-line bg-os-win px-4 py-2.5 text-os-fg"
          >
            Download CV
          </a>
          <a
            href={CONTACT.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-os-line bg-os-win px-4 py-2.5 text-os-fg"
          >
            <Github className="size-3.5" aria-hidden />
            GitHub
          </a>
        </div>
      </header>

      <div className="space-y-6">
        <section id="phone" aria-label={`${apps.length} Android apps on Google Play`} className="scroll-mt-4">
          <p className="mb-3 text-xs text-os-dim">
            {'// '}
            {apps.length} apps live on Google Play — tap one
          </p>
          <div className="mx-auto h-[620px] w-full max-w-[320px] rounded-[44px] bg-[#05080d] p-2.5 shadow-[0_0_0_2px_#1d2a38,0_40px_90px_-20px_rgba(0,0,0,0.9)]">
            <PhoneScreen className="rounded-[35px]" />
          </div>
        </section>

        <Panel id="terminal" title="hasan@dhaka: ~ — zsh" className="h-[360px]">
          <Terminal variant="mobile" />
        </Panel>

        <Panel id="web-work" title={`web-work — ${sites.length} projects`} className="h-[420px]">
          <BrowserContent />
        </Panel>

        <Panel id="about" title="about.ts" className="max-h-[500px]">
          <AboutCode />
        </Panel>

        <Panel id="games" title="games — arcade">
          <MobileGames />
        </Panel>

        <Panel id="contact" title="new message — mail">
          <ContactForm />
        </Panel>

        <footer className="pt-2 text-center text-xs text-os-dim">
          <a href={CONTACT.github} target="_blank" rel="noopener noreferrer" className="hover:text-os-fg">
            GitHub
          </a>{' '}
          ·{' '}
          <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-os-fg">
            LinkedIn
          </a>{' '}
          ·{' '}
          <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="hover:text-os-fg">
            WhatsApp
          </a>
          <p className="mt-2">© 2026 Hasan Al Mamun</p>
        </footer>
      </div>
    </div>
  )
}
