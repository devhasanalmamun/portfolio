import { cn } from '@/lib/utils'

interface IProps {
  className?: string
}

export default function IconFolderFilled(props: IProps) {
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
        d="M13.3333 3.33333V11.3333C13.3333 11.7015 13.0349 12 12.6667 12H0.666667C0.29848 12 0 11.7015 0 11.3333V2.66667H12.6667C13.0349 2.66667 13.3333 2.96515 13.3333 3.33333ZM6.9428 1.33333H0V0.666667C0 0.29848 0.29848 0 0.666667 0H5.60947L6.9428 1.33333Z"
        fill="currentColor"
      />
    </svg>
  )
}
