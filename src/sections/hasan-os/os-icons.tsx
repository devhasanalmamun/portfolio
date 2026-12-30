export function PhoneGlyph(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden
    >
      <rect x="6" y="2.5" width="12" height="19" rx="3" />
      <path d="M11 18h2" />
    </svg>
  )
}

export function GlobeGlyph(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      aria-hidden
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" />
    </svg>
  )
}

export function WhatsAppGlyph(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z" />
      <path
        d="M9 8.6c.2-.5.5-.6.8-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c.6 1.2 1.5 2 2.6 2.6l.6-.5c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.6.8-.6.3-1.4.4-2.5-.1a8.4 8.4 0 0 1-4.6-4.6c-.4-1-.3-1.9 0-2.4z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  )
}

export const glyphStyles = {
  terminal: 'border border-os-line bg-os-win text-os-mint',
  phone: 'bg-linear-to-br from-os-mint to-[#1f8f74] text-[#04131f]',
  browser: 'bg-linear-to-br from-os-sky to-[#2b3590] text-white',
  editor: 'bg-linear-to-br from-os-violet to-[#7d4aa0] text-white',
  snake: 'bg-linear-to-br from-os-peach to-[#d9733a] text-[#2b1406]',
  mail: 'bg-linear-to-br from-os-coral to-[#b5564b] text-white',
  whatsapp: 'bg-linear-to-br from-[#2bd970] to-[#128c5e] text-white',
  cv: 'bg-os-fg text-os-wall',
}
