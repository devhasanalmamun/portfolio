import { cva, VariantProps } from 'class-variance-authority'
import { Slot } from '@radix-ui/react-slot'
import React from 'react'

import { cn } from '@/lib/utils'

const headingVariants = cva('font-fira-code text-theme-heading-foreground', {
  variants: {
    variant: {
      h1: 'font-medium text-6xl leading-16.5',
      h2: 'text-5xl leading-14',
      h3: 'text-4xl leading-11.5',
      h4: 'text-3xl leading-10.5',
      h5: 'text-2xl leading-8.5',
      h6: 'text-xl leading-7.5',
    },
  },
  defaultVariants: {
    variant: 'h1',
  },
})

interface IHeadingProps extends React.HTMLAttributes<HTMLHeadingElement>, VariantProps<typeof headingVariants> {
  asChild?: boolean
}

const Heading = React.forwardRef<HTMLHeadingElement, IHeadingProps>(
  ({ className, variant, asChild = false, ...props }, ref) => {
    const Comp: React.ElementType = asChild ? Slot : (variant ?? 'h1')
    const classes = cn(headingVariants({ variant }), className)

    return <Comp className={classes} ref={ref} {...props} />
  },
)

Heading.displayName = 'Heading'

export default Heading
