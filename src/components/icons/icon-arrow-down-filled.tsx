import { cn } from '@/lib/utils'

interface IProps {
  className?: string
}

export default function IconArrowDownFilled(props: IProps) {
  return (
    <svg
      className={cn('text-slate-50', props.className)}
      xmlns="http://www.w3.org/2000/svg"
      width="8"
      height="4"
      viewBox="0 0 8 4"
      fill="none"
    >
      <path d="M4 4L0 0H8L4 4Z" fill="currentColor" />
    </svg>
  )
}
