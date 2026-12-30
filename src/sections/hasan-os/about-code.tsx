import { apps, sites } from '@/sections/hasan-os/os-data'

const S = (props: { children: string }) => <span className="text-os-coral">&apos;{props.children}&apos;</span>
const N = (props: { children: number }) => <span className="text-os-mint">{props.children}</span>

const lines: React.ReactNode[] = [
  <span key="c" className="text-os-dim">
    {'// about.ts — the short version'}
  </span>,
  <>
    <span className="text-os-violet">export const</span> <span className="text-os-peach">hasan</span> = {'{'}
  </>,
  <>
    {'  '}name: <S>Hasan Al Mamun</S>,
  </>,
  <>
    {'  '}role: <S>Full-stack engineer, front-end at heart</S>,
  </>,
  <>
    {'  '}based: <S>Dhaka, Bangladesh (GMT+6)</S>,
  </>,
  <>
    {'  '}web: [<S>React</S>, <S>Next.js</S>, <S>TypeScript</S>, <S>Laravel</S>, <S>Inertia</S>],
  </>,
  <>{'  '}ai: [</>,
  <>
    {'    '}
    <S>RAG Systems</S>, <S>AI Chatbot Integration</S>,
  </>,
  <>
    {'    '}
    <S>Prompt Engineering</S>, <S>Context Engineering</S>,
  </>,
  <>
    {'    '}
    <S>Agentic Coding</S>, <S>Rapid Prototyping</S>,
  </>,
  <>{'  '}],</>,
  <>
    {'  '}mobile: [<S>Kotlin</S>, <S>Jetpack Compose</S>, <S>KMP</S>],
  </>,
  <>
    {'  '}shipped: {'{'} androidApps: <N>{apps.length}</N>, webProducts: <N>{sites.length}</N> {'}'},
  </>,
  <>{'  '}education: [</>,
  <>
    {'    '}
    <S>BSc CSE — BUBT (CGPA 3.41)</S>,
  </>,
  <>
    {'    '}
    <S>Diploma CST — SIMT (CGPA 3.56)</S>,
  </>,
  <>{'  '}],</>,
  <>
    {'  '}cares: [<S>code quality</S>, <S>performance</S>, <S>clean UI</S>],
  </>,
  <>
    {'  '}openTo: <S>full-time roles + interesting contracts</S>,
  </>,
  <>{'}'}</>,
]

export default function AboutCode() {
  return (
    <div className="custom-scrollbar flex h-full overflow-auto text-[12.5px] leading-[1.75]">
      <div aria-hidden className="border-r border-os-line px-2.5 py-3 text-right text-[#3a5068] select-none">
        {lines.map((_, index) => (
          <div key={index}>{index + 1}</div>
        ))}
      </div>
      <pre className="px-4 py-3 font-fira-code whitespace-pre text-[#B7C3D0]">
        {lines.map((line, index) => (
          <div key={index}>{line}</div>
        ))}
      </pre>
    </div>
  )
}
