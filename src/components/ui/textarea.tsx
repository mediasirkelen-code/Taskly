import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-[10px] border border-edge bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-dim focus-visible:border-navy-600 focus-visible:ring-[3px] focus-visible:ring-navy-600/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-coral-600 aria-invalid:ring-coral-600/10 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
