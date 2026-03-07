import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all cursor-pointer outline-none focus-visible:border-navy-600 focus-visible:ring-[3px] focus-visible:ring-navy-600/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-coral-600 aria-invalid:ring-coral-600/10 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-navy-600 text-white hover:bg-navy-500",
        cta: "bg-coral-600 text-white hover:bg-coral-500 shadow-[0_4px_14px_rgba(208,90,78,0.25)] focus-visible:ring-coral-600/50",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20",
        outline:
          "border border-edge bg-page shadow-xs hover:bg-coral-50 hover:text-coral-600",
        secondary:
          "bg-navy-100 text-navy-950 hover:bg-navy-100/80",
        ghost:
          "hover:bg-coral-50 hover:text-coral-600",
        link: "text-navy-600 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2 has-[>svg]:px-4",
        xs: "h-7 gap-1 rounded-md px-2.5 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 rounded-md px-4 has-[>svg]:px-3",
        lg: "h-11 rounded-lg px-7 has-[>svg]:px-5",
        xl: "h-14 rounded-xl px-10 text-base has-[>svg]:px-7",
        icon: "size-10",
        "icon-xs": "size-7 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
