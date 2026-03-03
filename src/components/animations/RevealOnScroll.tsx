"use client";

import { useRevealAnimation } from "@/hooks/useRevealAnimation";

interface RevealOnScrollProps {
  children: React.ReactNode;
  direction?: "up" | "left" | "right";
  className?: string;
}

export function RevealOnScroll({
  children,
  direction = "up",
  className = "",
}: RevealOnScrollProps) {
  const ref = useRevealAnimation();
  const animClass =
    direction === "left"
      ? "reveal-left"
      : direction === "right"
        ? "reveal-right"
        : "reveal";

  return (
    <div ref={ref} className={`${animClass} ${className}`}>
      {children}
    </div>
  );
}
