import { cn } from '@/lib/utils'

interface IProps {
  className?: string
}

export default function IconMarkdownFilled(props: IProps) {
  return (
    <svg
      className={cn(props.className)}
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="12"
      viewBox="0 0 14 12"
      fill="none"
    >
      <path
        d="M0.666667 0H12.6667C13.0349 0 13.3333 0.29848 13.3333 0.666667V11.3333C13.3333 11.7015 13.0349 12 12.6667 12H0.666667C0.29848 12 0 11.7015 0 11.3333V0.666667C0 0.29848 0.29848 0 0.666667 0ZM3.33333 8.33333V5.66667L4.66667 7L6 5.66667V8.33333H7.33333V3.66667H6L4.66667 5L3.33333 3.66667H2V8.33333H3.33333ZM10.6667 6.33333V3.66667H9.33333V6.33333H8L10 8.33333L12 6.33333H10.6667Z"
        fill="currentColor"
      />
    </svg>
  )
}
