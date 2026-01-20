import * as React from 'react'

import { cn } from '@/lib/utils'

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'h-9 w-full min-w-0 rounded-lg border border-theme-stroke bg-theme-backdrop px-3 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none',
        'placeholder:text-theme-foreground/50',
        'dark:bg-input/30 dark:aria-invalid:ring-destructive/40',
        'selection:bg-primary/70 selection:text-theme-heading-foreground',
        'focus-visible:border-slate-300',
        'aria-invalid:ring-destructive/20 aria-invalid:border-destructive',
        'file:text-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium',
        'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
