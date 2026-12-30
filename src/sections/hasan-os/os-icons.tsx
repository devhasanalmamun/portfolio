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

export const glyphStyles = {
  terminal: 'border border-os-line bg-os-win text-os-mint',
  phone: 'bg-linear-to-br from-os-mint to-[#1f8f74] text-[#04131f]',
  browser: 'bg-linear-to-br from-os-sky to-[#2b3590] text-white',
  editor: 'bg-linear-to-br from-os-violet to-[#7d4aa0] text-white',
  snake: 'bg-linear-to-br from-os-peach to-[#d9733a] text-[#2b1406]',
  mail: 'bg-linear-to-br from-os-coral to-[#b5564b] text-white',
  cv: 'bg-os-fg text-os-wall',
}
