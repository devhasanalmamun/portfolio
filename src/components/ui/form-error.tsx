import { cn } from '@/lib/utils'

interface IProps {
  className?: string
  message?: string
}

export default function FormError(props: IProps) {
  return <p className={cn('pt-1 pl-1 text-xs text-theme-error', props.className)}>{props.message}</p>
}
