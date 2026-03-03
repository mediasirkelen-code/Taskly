"use client";

import { useCounterAnimation } from "@/hooks/useCounterAnimation";

interface AnimatedCounterProps {
  target: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
}

export function AnimatedCounter({
  target,
  suffix = "",
  prefix = "",
  duration = 2000,
  className = "",
}: AnimatedCounterProps) {
  const { ref, value } = useCounterAnimation(target, duration);

  return (
    <span ref={ref as React.RefObject<HTMLSpanElement>} className={`tabular-nums ${className}`}>
      {prefix}
      {value.toLocaleString("nb-NO")}
      {suffix}
    </span>
  );
}
