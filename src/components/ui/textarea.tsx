import * as React from 'react'

import { cn } from '@/lib/utils'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'flex min-h-32 w-full rounded-lg border border-theme-stroke bg-theme-backdrop p-3 text-sm text-theme-foreground shadow-xs transition-[color,box-shadow] outline-none',
        'selection:bg-primary/70 selection:text-theme-heading-foreground',
        'focus-visible:border-slate-300',
        'placeholder:text-theme-foreground/50',
        'aria-invalid:ring-destructive/20 aria-invalid:border-destructive',
        'dark:bg-input/30 dark:aria-invalid:ring-destructive/40',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
