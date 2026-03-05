import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:border-navy-600 focus-visible:ring-[3px] focus-visible:ring-navy-600/50 aria-invalid:border-coral-600 aria-invalid:ring-coral-600/10 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-navy-600 text-white [a&]:hover:bg-navy-600/90",
        secondary:
          "bg-navy-100 text-navy-950 [a&]:hover:bg-navy-100/90",
        destructive:
          "bg-red-600 text-white focus-visible:ring-red-600/20 dark:bg-red-600/60 dark:focus-visible:ring-red-600/40 [a&]:hover:bg-red-600/90",
        outline:
          "border-edge text-ink [a&]:hover:bg-coral-50 [a&]:hover:text-coral-600",
        ghost: "[a&]:hover:bg-coral-50 [a&]:hover:text-coral-600",
        link: "text-navy-600 underline-offset-4 [a&]:hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
