import { cn } from '@/lib/utils'

interface IProps {
  className?: string
  message?: string
}

export default function FormErrorPartial(props: IProps) {
  return <p className={cn('pt-1 text-xs text-red-500', props.className)}>{props.message}</p>
}
